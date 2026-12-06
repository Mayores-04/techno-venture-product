begin;

alter table public.transactions
  drop constraint if exists transactions_payment_method_check,
  drop constraint if exists transactions_payment_status_check;

alter table public.transactions
  add constraint transactions_payment_method_check
    check (payment_method in ('cash', 'gcash_qr_demo', 'card_tap_demo')),
  add constraint transactions_payment_status_check
    check (payment_status in ('paid', 'demo'));

create or replace function public._complete_sale(
  p_checkout_id uuid,
  p_payment_method text,
  p_cash_received numeric,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  sale_id uuid;
  receipt text;
  requested record;
  current_product public.products%rowtype;
  existing_sale public.transactions%rowtype;
  existing_items jsonb;
  sale_total numeric(12, 2) := 0;
  receipt_items jsonb := '[]'::jsonb;
  result_payment_status text;
begin
  if p_checkout_id is null then
    raise exception 'INVALID_ITEMS';
  end if;

  if p_payment_method is null
    or p_payment_method not in ('cash', 'gcash_qr_demo', 'card_tap_demo') then
    raise exception 'INVALID_PAYMENT_METHOD';
  end if;

  if p_payment_method = 'cash' then
    if p_cash_received is null
      or p_cash_received < 0
      or p_cash_received > 9999999999.99
      or round(p_cash_received, 2) <> p_cash_received then
      raise exception 'INVALID_CASH_AMOUNT';
    end if;
  elsif p_cash_received is distinct from 0 then
    raise exception 'INVALID_CASH_AMOUNT';
  end if;

  if p_items is null or jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'INVALID_ITEMS';
  end if;

  if jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 50 then
    raise exception 'INVALID_ITEMS';
  end if;

  if exists (
    select 1
    from jsonb_array_elements(p_items) as entry(value)
    where jsonb_typeof(entry.value) <> 'object'
      or coalesce(jsonb_typeof(entry.value->'barcode'), 'null') <> 'string'
      or nullif(trim(entry.value->>'barcode'), '') is null
      or not case
        when jsonb_typeof(entry.value->'quantity') = 'number' then
          (entry.value->>'quantity')::numeric between 1 and 999
          and trunc((entry.value->>'quantity')::numeric) = (entry.value->>'quantity')::numeric
        else false
      end
  ) then
    raise exception 'INVALID_ITEMS';
  end if;

  if exists (
    select 1
    from jsonb_array_elements(p_items) as entry(value)
    group by entry.value->>'barcode'
    having sum((entry.value->>'quantity')::integer) > 999
  ) then
    raise exception 'INVALID_ITEMS';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_checkout_id::text, 0));
  select * into existing_sale
  from public.transactions
  where checkout_request_id = p_checkout_id;

  if found then
    if existing_sale.payment_method <> p_payment_method then
      raise exception 'CHECKOUT_ID_REUSED';
    end if;

    select coalesce(
      jsonb_agg(jsonb_build_object(
        'id', coalesce(product_id, 0),
        'barcode', barcode,
        'name', product_name,
        'price', unit_price,
        'stock', 0,
        'quantity', quantity,
        'subtotal', subtotal
      ) order by product_name),
      '[]'::jsonb
    )
    into existing_items
    from public.transaction_items
    where transaction_id = existing_sale.id;

    return jsonb_build_object(
      'id', existing_sale.id,
      'receipt_number', existing_sale.receipt_number,
      'payment_method', existing_sale.payment_method,
      'payment_status', existing_sale.payment_status,
      'total', existing_sale.total,
      'cash_received', existing_sale.cash_received,
      'change_due', existing_sale.change_due,
      'created_at', existing_sale.created_at,
      'items', existing_items
    );
  end if;

  sale_id := gen_random_uuid();
  receipt := 'MM-' || to_char(now(), 'YYYYMMDD') || '-' ||
    upper(substr(replace(sale_id::text, '-', ''), 1, 8));
  result_payment_status := case when p_payment_method = 'cash' then 'paid' else 'demo' end;

  insert into public.transactions (
    id, checkout_request_id, receipt_number, payment_method, payment_status, total
  )
  values (sale_id, p_checkout_id, receipt, p_payment_method, result_payment_status, 0);

  for requested in
    select entry.value->>'barcode' as barcode,
      sum((entry.value->>'quantity')::integer)::integer as quantity
    from jsonb_array_elements(p_items) as entry(value)
    group by entry.value->>'barcode'
    order by entry.value->>'barcode'
  loop
    select * into current_product
    from public.products
    where products.barcode = requested.barcode
      and products.active
    for update;

    if not found then
      raise exception 'BARCODE_NOT_FOUND';
    end if;

    if current_product.stock < requested.quantity then
      raise exception 'INSUFFICIENT_STOCK:%', current_product.name;
    end if;

    update public.products
    set stock = stock - requested.quantity
    where id = current_product.id
    returning * into current_product;

    sale_total := sale_total + current_product.price * requested.quantity;

    insert into public.transaction_items (
      transaction_id,
      product_id,
      product_name,
      barcode,
      unit_price,
      quantity,
      subtotal
    ) values (
      sale_id,
      current_product.id,
      current_product.name,
      current_product.barcode,
      current_product.price,
      requested.quantity,
      current_product.price * requested.quantity
    );

    receipt_items := receipt_items || jsonb_build_array(jsonb_build_object(
      'id', current_product.id,
      'barcode', current_product.barcode,
      'name', current_product.name,
      'price', current_product.price,
      'stock', current_product.stock + requested.quantity,
      'quantity', requested.quantity,
      'subtotal', current_product.price * requested.quantity
    ));
  end loop;

  if p_payment_method = 'cash' and p_cash_received < sale_total then
    raise exception 'INSUFFICIENT_CASH';
  end if;

  update public.transactions
  set total = sale_total,
    cash_received = case when p_payment_method = 'cash' then p_cash_received else 0 end,
    change_due = case when p_payment_method = 'cash' then p_cash_received - sale_total else 0 end
  where id = sale_id;

  return jsonb_build_object(
    'id', sale_id,
    'receipt_number', receipt,
    'payment_method', p_payment_method,
    'payment_status', result_payment_status,
    'total', sale_total,
    'cash_received', case when p_payment_method = 'cash' then p_cash_received else 0 end,
    'change_due', case when p_payment_method = 'cash' then p_cash_received - sale_total else 0 end,
    'created_at', now(),
    'items', receipt_items
  );
end;
$$;

create or replace function public.complete_cash_sale(
  p_checkout_id uuid,
  p_cash_received numeric,
  p_items jsonb
)
returns jsonb
language sql
security definer
set search_path = ''
as $$
  select public._complete_sale(p_checkout_id, 'cash', p_cash_received, p_items);
$$;

create or replace function public.complete_demo_sale(
  p_checkout_id uuid,
  p_payment_method text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_payment_method is null
    or p_payment_method not in ('gcash_qr_demo', 'card_tap_demo') then
    raise exception 'INVALID_PAYMENT_METHOD';
  end if;

  return public._complete_sale(p_checkout_id, p_payment_method, 0, p_items);
end;
$$;

revoke all on function public._complete_sale(uuid, text, numeric, jsonb) from public, anon, authenticated;
revoke all on function public.complete_cash_sale(uuid, numeric, jsonb) from public, anon, authenticated;
revoke all on function public.complete_demo_sale(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.complete_demo_sale(uuid, text, jsonb) to anon, authenticated;

commit;
