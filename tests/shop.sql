-- Checks supabase/shop.sql on a scratch Postgres database (never the live one):
--   createdb shoptest && psql -d shoptest -v ON_ERROR_STOP=1 -f tests/shop.sql
-- Ends with "shop.sql: all checks passed".
\set QUIET on
do $$ begin
  if not exists (select from pg_roles where rolname = 'anon') then create role anon; end if;
  if not exists (select from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
end $$;
-- Stand-ins for what Supabase and cms.sql provide.
create function public.is_admin() returns boolean language sql stable as $$ select current_setting('test.admin', true) = 'yes' $$;
create function public.set_updated_at() returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant all on sequences to anon, authenticated;
\ir ../supabase/shop.sql
\ir ../supabase/shop.sql

create function public.refused(q text, pattern text) returns void language plpgsql as $$
begin
  begin execute q; exception when others then
    if sqlerrm like pattern then return; end if;
    raise exception 'wrong error for %: %', q, sqlerrm;
  end;
  raise exception 'should have been refused: %', q;
end $$;
create function public.ord(slug text, q int, method text default 'pickup') returns text language sql as
  $$ select format('select place_order(%L, %s, ''Ada Obi'', ''+2348034377953'', null, %L, null, null)', slug, q, method) $$;

insert into products (slug, name, price_naira, unit, stock, min_quantity, delivery, availability, is_published) values
  ('bird', 'Bird', 9000, 'bird', 10, 2, false, 'available', true),
  ('pepper', 'Pepper', null, 'kg', null, 1, true, 'available', true),
  ('soon', 'Soon', 100, 'kg', null, 1, true, 'coming_soon', true),
  ('empty', 'Empty', 100, 'kg', 0, 1, true, 'available', true),
  ('draft', 'Draft', 100, 'kg', null, 1, true, 'available', false);

set role anon;
do $$ declare r jsonb; begin
  r := place_order('bird', 6, 'Ada Obi', '+2348034377953', null, 'pickup', null, null);
  assert (r->>'total_naira')::int = 54000, 'total from the database price';
  assert r->>'order_no' like 'TCS-%', 'order number';
  r := place_order('bird', 6, 'Bala Musa', '+2348034377954', null, 'pickup', null, null);
  r := place_order('pepper', 3, 'Ada Obi', '+2348034377953', null, 'delivery', 'Jos', null);
  assert r->>'total_naira' is null, 'no total when price is on request';
  perform refused(ord('bird', 1), 'SHOP_MINIMUM 2');
  perform refused(ord('bird', 11), 'SHOP_STOCK 10');
  perform refused(ord('bird', 2, 'delivery'), 'SHOP_PICKUP_ONLY');
  perform refused(ord('soon', 1), 'SHOP_UNAVAILABLE');
  perform refused(ord('empty', 1), 'SHOP_UNAVAILABLE');
  perform refused(ord('draft', 1), 'SHOP_UNAVAILABLE');
  perform refused(ord('pepper', -1), 'SHOP_MINIMUM%');
  assert (select count(*) from shop_orders) = 0, 'visitors cannot read orders';
  assert (select count(*) from products) = 4, 'visitors cannot see drafts';
  perform refused($q$insert into shop_orders (product_name, quantity, customer_name, phone, method) values ('x', 1, 'xx', '+23480343779', 'pickup')$q$, '%row-level security%');
  update products set price_naira = 1;
end $$;
reset role;
do $$ begin assert (select price_naira from products where slug = 'bird') = 9000, 'visitors cannot change prices'; end $$;

set test.admin = 'yes';
set role authenticated;
do $$ declare a uuid; b uuid; begin
  select id into a from shop_orders where phone = '+2348034377953' and product_name = 'Bird';
  select id into b from shop_orders where phone = '+2348034377954';
  update shop_orders set status = 'confirmed' where id = a;
  assert (select stock from products where slug = 'bird') = 4, 'confirming takes stock';
  perform refused(format('update shop_orders set status = ''confirmed'' where id = %L', b), 'Only 4 left%');
  update shop_orders set status = 'collected', paid = true where id = a;
  assert (select stock from products where slug = 'bird') = 4, 'collecting does not take it twice';
  update shop_orders set status = 'cancelled' where id = a;
  assert (select stock from products where slug = 'bird') = 10, 'cancelling returns stock';
  update shop_orders set status = 'confirmed' where product_name = 'Pepper';
  assert (select stock from products where slug = 'pepper') is null, 'uncounted stock stays uncounted';
  delete from products where slug = 'bird';
  assert (select count(*) from shop_orders where product_name = 'Bird') = 2, 'orders outlive the product';
end $$;
reset role;
do $$ begin
  for i in 1..9 loop perform place_order('pepper', 1, 'Ada Obi', '+2348034377953', null, 'pickup', null, null); exit when i = 8; end loop;
  perform refused(ord('pepper', 1), 'SHOP_TOO_MANY');
end $$;
\echo shop.sql: all checks passed
