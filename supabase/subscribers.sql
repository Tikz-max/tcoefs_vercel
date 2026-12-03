-- Newsletter and event-announcement subscribers.
-- Run once in Supabase > SQL Editor (after cms.sql, which defines is_admin()).
-- Visitors can only add themselves; only administrators can read the list.

create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 254),
  name text check (name is null or length(name) <= 120),
  source text check (source is null or length(source) <= 60),
  unsubscribe_token uuid not null default gen_random_uuid(),
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index if not exists subscribers_email_key on public.subscribers (lower(email));

alter table public.subscribers enable row level security;

drop policy if exists "Anyone can subscribe" on public.subscribers;
create policy "Anyone can subscribe" on public.subscribers
  for insert to anon, authenticated
  with check (unsubscribed_at is null);

drop policy if exists "Admins read subscribers" on public.subscribers;
create policy "Admins read subscribers" on public.subscribers
  for select to authenticated using (public.is_admin());

drop policy if exists "Admins update subscribers" on public.subscribers;
create policy "Admins update subscribers" on public.subscribers
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins delete subscribers" on public.subscribers;
create policy "Admins delete subscribers" on public.subscribers
  for delete to authenticated using (public.is_admin());

-- Unsubscribe link: works with the secret token only, without exposing the list.
create or replace function public.unsubscribe(p_token uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  with u as (
    update public.subscribers set unsubscribed_at = coalesce(unsubscribed_at, now())
    where unsubscribe_token = p_token
    returning 1
  )
  select exists (select 1 from u);
$$;

revoke all on function public.unsubscribe(uuid) from public;
grant execute on function public.unsubscribe(uuid) to anon, authenticated;
