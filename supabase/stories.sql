-- Homepage Spotlight cards and "Latest from the Centre" news tiles,
-- managed in Admin > Spotlight & News. Run once in Supabase > SQL Editor
-- (after cms.sql, which defines is_admin() and set_updated_at()).
-- Until rows exist, the site shows the built-in items in lib/content/field.ts.

create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('spotlight', 'news')),
  label text,            -- Spotlight: small heading, e.g. "Research farm"
  date_label text,       -- News: e.g. "November 2026"
  title text not null,
  body text not null default '',
  image text not null,
  alt text not null default '',
  href text,             -- Spotlight: where the button goes
  cta text,              -- Spotlight: button text
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by text
);

create index if not exists stories_kind_order on public.stories (kind, display_order);

drop trigger if exists stories_updated_at on public.stories;
create trigger stories_updated_at before update on public.stories
  for each row execute function public.set_updated_at();

alter table public.stories enable row level security;

drop policy if exists "Public reads published stories" on public.stories;
create policy "Public reads published stories" on public.stories
  for select using (is_published or public.is_admin());

drop policy if exists "Admins insert stories" on public.stories;
create policy "Admins insert stories" on public.stories
  for insert to authenticated with check (public.is_admin());

drop policy if exists "Admins update stories" on public.stories;
create policy "Admins update stories" on public.stories
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins delete stories" on public.stories;
create policy "Admins delete stories" on public.stories
  for delete to authenticated using (public.is_admin());
