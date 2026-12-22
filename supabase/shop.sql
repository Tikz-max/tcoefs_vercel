-- TCoEFS: shop (public /shop, Admin > Products, Admin > Orders)
--
-- Run once in Supabase: SQL Editor > New query > paste > Run.
-- Run cms.sql first (it creates is_admin() and set_updated_at()). Safe to re-run.
--
-- Visitors can read published products. They cannot read or write orders:
-- the only way to create one is place_order(), which takes the price and
-- availability from this database, never from the browser.

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,                 -- web address: /shop/<slug>
  name text not null,
  category text not null default '',
  summary text not null default '',
  details text,                              -- paragraphs separated by blank lines
  price_naira integer check (price_naira > 0), -- empty = "Price on request"
  unit text not null default '',             -- e.g. "bird", "kg", "crate of 30"
  photos jsonb not null default '[]'::jsonb,
  availability text not null default 'available'
    check (availability in ('available', 'coming_soon', 'sold_out')),
  stock integer check (stock >= 0),          -- empty = not counted; 0 shows as sold out
  min_quantity integer not null default 1 check (min_quantity >= 1),
  delivery boolean not null default false,   -- false = pickup only
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by text
);

create sequence if not exists public.shop_order_no start 1001;

create table if not exists public.shop_orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique default 'TCS-' || nextval('public.shop_order_no'),
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,                -- as they were when ordered
  unit text not null default '',
  unit_price_naira integer,
  quantity integer not null check (quantity between 1 and 10000),
  total_naira bigint check (total_naira >= 0),
  customer_name text not null check (length(customer_name) between 2 and 120),
  phone text not null check (phone ~ '^\+\d{8,15}$'),
  email text check (length(email) <= 254),
  method text not null check (method in ('pickup', 'delivery')),
  address text check (length(address) <= 400),
  note text check (length(note) <= 1000),
  status text not null default 'new'
    check (status in ('new', 'confirmed', 'collected', 'cancelled')),
  paid boolean not null default false,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by text
);

create index if not exists shop_orders_created_idx on public.shop_orders (created_at desc);
create index if not exists shop_orders_phone_idx on public.shop_orders (phone, created_at desc);

drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();
drop trigger if exists shop_orders_updated_at on public.shop_orders;
create trigger shop_orders_updated_at before update on public.shop_orders
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------------- access
alter table public.products enable row level security;
alter table public.shop_orders enable row level security;

drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products
  for select using (is_published or public.is_admin());
drop policy if exists "admin insert products" on public.products;
create policy "admin insert products" on public.products
  for insert to authenticated with check (public.is_admin());
drop policy if exists "admin update products" on public.products;
create policy "admin update products" on public.products
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin delete products" on public.products;
create policy "admin delete products" on public.products
  for delete to authenticated using (public.is_admin());

-- No insert policy on purpose: orders are created by place_order() only.
drop policy if exists "admin read orders" on public.shop_orders;
create policy "admin read orders" on public.shop_orders
  for select to authenticated using (public.is_admin());
drop policy if exists "admin update orders" on public.shop_orders;
create policy "admin update orders" on public.shop_orders
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin delete orders" on public.shop_orders;
create policy "admin delete orders" on public.shop_orders
  for delete to authenticated using (public.is_admin());

-- -------------------------------------------------------------- place order
create or replace function public.place_order(
  p_slug text, p_quantity integer, p_name text, p_phone text,
  p_email text, p_method text, p_address text, p_note text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  p public.products;
  o public.shop_orders;
begin
  select * into p from public.products where slug = p_slug and is_published;
  if not found or p.availability <> 'available' or p.stock = 0 then
    raise exception 'SHOP_UNAVAILABLE';
  end if;
  if p_quantity is null or p_quantity < p.min_quantity then
    raise exception 'SHOP_MINIMUM %', p.min_quantity;
  end if;
  if p.stock is not null and p_quantity > p.stock then
    raise exception 'SHOP_STOCK %', p.stock;
  end if;
  if p_method = 'delivery' and not p.delivery then
    raise exception 'SHOP_PICKUP_ONLY';
  end if;
  if (select count(*) from public.shop_orders
      where phone = p_phone and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'SHOP_TOO_MANY';
  end if;

  insert into public.shop_orders
    (product_id, product_name, unit, unit_price_naira, quantity, total_naira,
     customer_name, phone, email, method, address, note)
  values
    (p.id, p.name, p.unit, p.price_naira, p_quantity, p.price_naira::bigint * p_quantity,
     p_name, p_phone, p_email, p_method, p_address, p_note)
  returning * into o;

  return jsonb_build_object('order_no', o.order_no, 'product_name', o.product_name,
    'unit', o.unit, 'quantity', o.quantity, 'total_naira', o.total_naira);
end;
$$;

revoke all on function public.place_order(text, integer, text, text, text, text, text, text) from public;
grant execute on function public.place_order(text, integer, text, text, text, text, text, text) to anon, authenticated;

-- ------------------------------------------------------------ stock keeping
-- Confirming an order takes its quantity out of stock; cancelling it (or
-- moving it back to new) or deleting it before collection puts it back.
-- Products without a stock figure are left alone.
create or replace function public.shop_order_stock()
returns trigger
language plpgsql
as $$
declare
  held_before boolean := old.status in ('confirmed', 'collected');
  held_after boolean := false;
  left_over integer;
begin
  if tg_op = 'DELETE' then
    if old.status = 'confirmed' then
      update public.products set stock = stock + old.quantity
        where id = old.product_id and stock is not null;
    end if;
    return old;
  end if;

  held_after := new.status in ('confirmed', 'collected');
  if held_after and not held_before then
    -- lock the product so two confirmations cannot both take the last ones
    select stock into left_over from public.products where id = new.product_id for update;
    if left_over is not null then
      if left_over < new.quantity then
        raise exception 'Only % left in stock. Update the stock in Products first.', left_over;
      end if;
      update public.products set stock = stock - new.quantity where id = new.product_id;
    end if;
  elsif held_before and not held_after then
    update public.products set stock = stock + old.quantity
      where id = old.product_id and stock is not null;
  end if;
  return new;
end;
$$;

drop trigger if exists shop_orders_stock on public.shop_orders;
create trigger shop_orders_stock before update of status or delete on public.shop_orders
  for each row execute function public.shop_order_stock();
