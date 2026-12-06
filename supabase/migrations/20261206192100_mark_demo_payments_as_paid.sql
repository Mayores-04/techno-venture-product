begin;

create or replace function public.set_transaction_payment_status_paid()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.payment_status := 'paid';
  return new;
end;
$$;

revoke all on function public.set_transaction_payment_status_paid() from public, anon, authenticated;

drop trigger if exists transactions_force_paid_status on public.transactions;
create trigger transactions_force_paid_status
before insert or update on public.transactions
for each row
execute function public.set_transaction_payment_status_paid();

update public.transactions
set payment_status = 'paid'
where payment_status <> 'paid';

alter table public.transactions
  drop constraint if exists transactions_payment_status_check;

alter table public.transactions
  add constraint transactions_payment_status_check
  check (payment_status = 'paid');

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
declare
  result jsonb;
begin
  if p_payment_method is null
    or p_payment_method not in ('gcash_qr_demo', 'card_tap_demo') then
    raise exception 'INVALID_PAYMENT_METHOD';
  end if;

  result := public._complete_sale(p_checkout_id, p_payment_method, 0, p_items);

  return jsonb_set(result, '{payment_status}', '"paid"'::jsonb);
end;
$$;

revoke all on function public.complete_demo_sale(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.complete_demo_sale(uuid, text, jsonb) to anon, authenticated;

commit;
