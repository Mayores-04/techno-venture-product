begin;

alter table public.transactions
  add column if not exists is_sample boolean not null default false;

insert into public.products (
  barcode, name, price, stock, category, brand, description, unit, size
) values
  ('4800002000017', 'Long-Grain Rice', 315, 28, 'Staples', 'DailyGrain', 'Well-milled long-grain rice for everyday meals.', 'sack', '5 kg'),
  ('4800002000024', 'Jasmine Rice', 68, 34, 'Staples', 'DailyGrain', 'Fragrant jasmine rice for family meals.', 'bag', '1 kg'),
  ('4800002000031', 'Cooking Oil', 99, 22, 'Pantry', 'Golden Kitchen', 'Refined cooking oil for daily frying and sautéing.', 'bottle', '1 L'),
  ('4800002000048', 'White Sugar', 78, 40, 'Pantry', 'DailyGrain', 'Granulated white sugar for drinks and baking.', 'bag', '1 kg'),
  ('4800002000055', 'Iodized Salt', 24, 50, 'Pantry', 'DailyGrain', 'Fine iodized salt for everyday cooking.', 'pack', '500 g'),
  ('4800002000062', 'Brown Eggs', 118, 14, 'Dairy & Eggs', 'FarmFresh', 'Fresh brown eggs, sold by the dozen.', 'dozen', '12 pcs'),
  ('4800002000079', 'Fresh Milk', 108, 9, 'Dairy', 'DailyDairy', 'Pasteurized whole milk for drinking and cooking.', 'carton', '1 L'),
  ('4800002000086', 'Powdered Milk', 142, 12, 'Dairy', 'DailyDairy', 'Instant powdered milk for hot or cold drinks.', 'pouch', '300 g'),
  ('4800002000093', 'White Bread Loaf', 56, 8, 'Bakery', 'DailyBake', 'Soft sliced white bread for breakfast and snacks.', 'loaf', '400 g'),
  ('4800002000109', 'Sardines in Tomato Sauce', 29, 48, 'Canned Goods', 'Harbor Pantry', 'Sardines in a savory tomato sauce.', 'can', '155 g'),
  ('4800002000116', 'Corned Beef', 52, 26, 'Canned Goods', 'Harbor Pantry', 'Ready-to-heat corned beef for quick meals.', 'can', '150 g'),
  ('4800002000123', 'Tuna Flakes', 45, 18, 'Canned Goods', 'Harbor Pantry', 'Tuna flakes in a light savory sauce.', 'can', '180 g'),
  ('4800002000130', 'Classic Instant Coffee', 88, 30, 'Beverages', 'Morning Cup', 'Classic instant coffee in convenient sachets.', 'box', '10 sachets'),
  ('4800002000147', '3-in-1 Coffee Mix', 96, 42, 'Beverages', 'Morning Cup', 'Coffee, creamer, and sugar in single-serve sachets.', 'box', '10 sachets'),
  ('4800002000154', 'Green Tea', 82, 7, 'Beverages', 'Morning Cup', 'Green tea bags for a light daily brew.', 'box', '25 bags'),
  ('4800002000161', 'Orange Juice Drink', 92, 16, 'Beverages', 'SunVale', 'Ready-to-drink orange beverage for the whole family.', 'carton', '1 L'),
  ('4800002000178', 'Purified Water', 33, 36, 'Beverages', 'FreshSpring', 'Purified drinking water for home or on-the-go.', 'bottle', '1.5 L'),
  ('4800002000185', 'Cola Soft Drink', 82, 24, 'Beverages', 'FizzUp', 'Cola soft drink in a shareable bottle.', 'bottle', '1.5 L'),
  ('4800002000192', 'Vanilla Ice Cream', 199, 6, 'Frozen', 'CoolTreat', 'Creamy vanilla ice cream for desserts and sharing.', 'tub', '1 L'),
  ('4800002000208', 'Chicken Nuggets', 179, 5, 'Frozen', 'FarmFresh', 'Frozen breaded chicken nuggets for quick meals.', 'pack', '500 g'),
  ('4800002000215', 'Processed Cheese Slices', 95, 11, 'Dairy', 'DailyDairy', 'Individually sliced processed cheese for sandwiches.', 'pack', '10 slices'),
  ('4800002000222', 'Yogurt Drink', 19, 20, 'Dairy', 'DailyDairy', 'Chilled yogurt drink in a single-serve bottle.', 'bottle', '80 ml'),
  ('4800002000239', 'Peanut Butter', 129, 4, 'Pantry', 'DailyBake', 'Creamy peanut butter for toast and sandwiches.', 'jar', '340 g'),
  ('4800002000246', 'Tomato Ketchup', 68, 21, 'Condiments', 'Kitchen Table', 'Tomato ketchup for snacks and family meals.', 'bottle', '500 g'),
  ('4800002000253', 'Soy Sauce', 52, 18, 'Condiments', 'Kitchen Table', 'Savory soy sauce for marinades and cooking.', 'bottle', '1 L'),
  ('4800002000260', 'Cane Vinegar', 42, 15, 'Condiments', 'Kitchen Table', 'Cane vinegar for dipping sauces and cooking.', 'bottle', '1 L'),
  ('4800002000277', 'Daily Shampoo', 179, 14, 'Personal Care', 'Everyday Care', 'Everyday shampoo for regular hair care.', 'bottle', '340 ml'),
  ('4800002000284', 'Daily Conditioner', 169, 13, 'Personal Care', 'Everyday Care', 'Everyday conditioner for soft, manageable hair.', 'bottle', '340 ml'),
  ('4800002000291', 'Bath Soap 3-Pack', 84, 32, 'Personal Care', 'Everyday Care', 'Mild bath soap bars for the whole household.', 'pack', '3 x 90 g'),
  ('4800002000307', 'Laundry Detergent', 198, 10, 'Household', 'CleanHome', 'Powder detergent for regular household laundry.', 'pouch', '1.8 kg'),
  ('4800002000314', 'Fabric Conditioner', 105, 0, 'Household', 'CleanHome', 'Fabric conditioner for a fresh laundry finish.', 'bottle', '1 L'),
  ('4800002000321', 'Toilet Tissue 4-Roll Pack', 92, 25, 'Household', 'SoftNest', 'Soft two-ply toilet tissue for everyday use.', 'pack', '4 rolls'),
  ('4800002000338', 'Toothbrush Twin Pack', 75, 8, 'Personal Care', 'Everyday Care', 'Soft-bristle toothbrushes for daily oral care.', 'pack', '2 pcs'),
  ('4800002000345', 'Sanitary Pads', 89, 6, 'Personal Care', 'Everyday Care', 'Regular absorbency sanitary pads for daily comfort.', 'pack', '10 pcs'),
  ('4800002000352', 'Baby Diapers Medium', 155, 3, 'Baby Care', 'Little Steps', 'Medium-size disposable diapers for everyday use.', 'pack', '10 pcs'),
  ('4800002000369', 'Instant Oatmeal', 119, 12, 'Breakfast', 'DailyGrain', 'Quick-cooking oatmeal in single-serve sachets.', 'box', '10 sachets'),
  ('4800002000376', 'Elbow Macaroni', 62, 17, 'Staples', 'DailyGrain', 'Dried elbow macaroni for pasta and soups.', 'pack', '400 g'),
  ('4800002000383', 'Canned Tomatoes', 49, 28, 'Canned Goods', 'Kitchen Table', 'Chopped tomatoes for sauces, stews, and soups.', 'can', '400 g'),
  ('4800002000390', 'Adult Dog Food', 128, 9, 'Pet Care', 'GoodPaws', 'Complete dry food for adult dogs.', 'bag', '1 kg'),
  ('4800002000406', 'Luncheon Meat', 115, 3, 'Canned Goods', 'Harbor Pantry', 'Ready-to-serve luncheon meat for quick meals.', 'can', '350 g')
on conflict (barcode) do nothing;

select setval(
  pg_get_serial_sequence('public.products', 'id'),
  greatest((select coalesce(max(id), 1) from public.products), 1),
  true
);

create temporary table kwenta_sample_sales (
  receipt_number text primary key,
  payment_method text not null check (payment_method in ('cash', 'gcash_qr_demo', 'card_tap_demo')),
  days_ago integer not null,
  sale_hour integer not null check (sale_hour between 0 and 23),
  items jsonb not null
) on commit drop;

insert into kwenta_sample_sales (receipt_number, payment_method, days_ago, sale_hour, items) values
  ('SAMPLE-0001', 'cash', 0, 17, jsonb_build_array(
    jsonb_build_object('barcode', '4800002000017', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000062', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000079', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000093', 'quantity', 1),
    jsonb_build_object('barcode', '4800001000028', 'quantity', 2),
    jsonb_build_object('barcode', '4800002000178', 'quantity', 2)
  )),
  ('SAMPLE-0002', 'gcash_qr_demo', 0, 12, jsonb_build_array(
    jsonb_build_object('barcode', '4800002000147', 'quantity', 1),
    jsonb_build_object('barcode', '4800001000042', 'quantity', 2),
    jsonb_build_object('barcode', '4800001000059', 'quantity', 1),
    jsonb_build_object('barcode', '4800001000066', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000130', 'quantity', 1)
  )),
  ('SAMPLE-0003', 'cash', 0, 9, jsonb_build_array(
    jsonb_build_object('barcode', '4800002000109', 'quantity', 2),
    jsonb_build_object('barcode', '4800002000024', 'quantity', 3),
    jsonb_build_object('barcode', '4800002000031', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000048', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000055', 'quantity', 1)
  )),
  ('SAMPLE-0004', 'card_tap_demo', 0, 15, jsonb_build_array(
    jsonb_build_object('barcode', '4800002000277', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000284', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000291', 'quantity', 1),
    jsonb_build_object('barcode', '4800001000080', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000338', 'quantity', 1)
  )),
  ('SAMPLE-0005', 'cash', 1, 19, jsonb_build_array(
    jsonb_build_object('barcode', '4800002000192', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000208', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000185', 'quantity', 1),
    jsonb_build_object('barcode', '4800001000011', 'quantity', 1)
  )),
  ('SAMPLE-0006', 'gcash_qr_demo', 1, 14, jsonb_build_array(
    jsonb_build_object('barcode', '4800002000307', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000314', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000321', 'quantity', 1),
    jsonb_build_object('barcode', '4800001000073', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000260', 'quantity', 1)
  )),
  ('SAMPLE-0007', 'cash', 1, 10, jsonb_build_array(
    jsonb_build_object('barcode', '4800002000369', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000376', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000383', 'quantity', 2),
    jsonb_build_object('barcode', '4800002000253', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000246', 'quantity', 1)
  )),
  ('SAMPLE-0008', 'card_tap_demo', 2, 18, jsonb_build_array(
    jsonb_build_object('barcode', '4800002000352', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000222', 'quantity', 2),
    jsonb_build_object('barcode', '4800002000086', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000215', 'quantity', 1)
  )),
  ('SAMPLE-0009', 'cash', 2, 16, jsonb_build_array(
    jsonb_build_object('barcode', '4800002000116', 'quantity', 2),
    jsonb_build_object('barcode', '4800002000123', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000239', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000161', 'quantity', 1),
    jsonb_build_object('barcode', '4800001000035', 'quantity', 1)
  )),
  ('SAMPLE-0010', 'gcash_qr_demo', 3, 13, jsonb_build_array(
    jsonb_build_object('barcode', '4800002000154', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000178', 'quantity', 3),
    jsonb_build_object('barcode', '4800002000185', 'quantity', 1),
    jsonb_build_object('barcode', '4800001000011', 'quantity', 2)
  )),
  ('SAMPLE-0011', 'cash', 3, 11, jsonb_build_array(
    jsonb_build_object('barcode', '4800002000345', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000352', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000277', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000291', 'quantity', 2)
  )),
  ('SAMPLE-0012', 'card_tap_demo', 4, 20, jsonb_build_array(
    jsonb_build_object('barcode', '4800002000017', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000031', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000048', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000109', 'quantity', 2),
    jsonb_build_object('barcode', '4800002000116', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000130', 'quantity', 1)
  )),
  ('SAMPLE-0013', 'cash', 4, 8, jsonb_build_array(
    jsonb_build_object('barcode', '4800002000024', 'quantity', 2),
    jsonb_build_object('barcode', '4800002000062', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000093', 'quantity', 1),
    jsonb_build_object('barcode', '4800001000011', 'quantity', 2),
    jsonb_build_object('barcode', '4800002000222', 'quantity', 2)
  )),
  ('SAMPLE-0014', 'gcash_qr_demo', 5, 17, jsonb_build_array(
    jsonb_build_object('barcode', '4800002000307', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000321', 'quantity', 2),
    jsonb_build_object('barcode', '4800002000338', 'quantity', 1),
    jsonb_build_object('barcode', '4800001000073', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000260', 'quantity', 1)
  )),
  ('SAMPLE-0015', 'cash', 6, 14, jsonb_build_array(
    jsonb_build_object('barcode', '4800002000192', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000208', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000185', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000161', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000215', 'quantity', 1)
  )),
  ('SAMPLE-0016', 'card_tap_demo', 7, 16, jsonb_build_array(
    jsonb_build_object('barcode', '4800002000017', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000024', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000031', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000048', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000055', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000062', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000079', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000086', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000093', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000109', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000116', 'quantity', 1),
    jsonb_build_object('barcode', '4800002000123', 'quantity', 1)
  ));

do $$
begin
  if exists (
    select 1
    from kwenta_sample_sales as sale
    cross join lateral jsonb_array_elements(sale.items) as item(value)
    left join public.products as product
      on product.barcode = item.value->>'barcode'
    where product.id is null
  ) then
    raise exception 'A sample transaction references a missing product barcode.';
  end if;
end;
$$;

with sale_totals as (
  select
    sale.receipt_number,
    sale.payment_method,
    sale.days_ago,
    sale.sale_hour,
    sum(product.price * (item.value->>'quantity')::integer)::numeric(12, 2) as total
  from kwenta_sample_sales as sale
  cross join lateral jsonb_array_elements(sale.items) as item(value)
  join public.products as product
    on product.barcode = item.value->>'barcode'
  group by sale.receipt_number, sale.payment_method, sale.days_ago, sale.sale_hour
)
insert into public.transactions (
  id,
  checkout_request_id,
  receipt_number,
  payment_method,
  payment_status,
  total,
  cash_received,
  change_due,
  created_at,
  is_sample
)
select
  md5('kwenta-sample-sale:' || receipt_number)::uuid,
  md5('kwenta-sample-request:' || receipt_number)::uuid,
  receipt_number,
  payment_method,
  'paid',
  total,
  case when payment_method = 'cash' then ceil(total / 100) * 100 else 0 end,
  case when payment_method = 'cash' then ceil(total / 100) * 100 - total else 0 end,
  date_trunc('day', now()) - days_ago * interval '1 day' + sale_hour * interval '1 hour',
  true
from sale_totals
on conflict (receipt_number) do nothing;

insert into public.transaction_items (
  id,
  transaction_id,
  product_id,
  product_name,
  barcode,
  unit_price,
  quantity,
  subtotal
)
select
  md5('kwenta-sample-item:' || sale.receipt_number || ':' || product.barcode)::uuid,
  md5('kwenta-sample-sale:' || sale.receipt_number)::uuid,
  product.id,
  product.name,
  product.barcode,
  product.price,
  (item.value->>'quantity')::integer,
  product.price * (item.value->>'quantity')::integer
from kwenta_sample_sales as sale
cross join lateral jsonb_array_elements(sale.items) as item(value)
join public.products as product
  on product.barcode = item.value->>'barcode'
where exists (
  select 1
  from public.transactions as seeded_sale
  where seeded_sale.id = md5('kwenta-sample-sale:' || sale.receipt_number)::uuid
    and seeded_sale.is_sample
)
on conflict (id) do nothing;

commit;
