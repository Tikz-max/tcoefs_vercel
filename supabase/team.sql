-- TCoEFS: team (staff and leadership) profiles managed from the admin
--
-- Run this once in Supabase: SQL Editor > New query > paste > Run.
-- Run cms.sql first (it creates is_admin() and set_updated_at()).
-- It is safe to run again later.
--
-- After running it, open /admin > Team and click "Import current team" to copy
-- the profiles the site shows today into the database. Until a profile is in
-- the table, the website keeps showing the built-in team list.

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  role text not null default '',
  group_name text not null default 'Scientific Team'
    check (group_name in ('Director', 'Deputy', 'Scientific Team',
                          'Administrative & Support', 'Developer')),
  specialization text not null default '',
  institution text,
  image_url text,
  image_position text,
  featured_summary text,
  profile_summary jsonb not null default '[]'::jsonb,   -- paragraphs
  qualifications jsonb not null default '[]'::jsonb,    -- strings
  research_interests jsonb not null default '[]'::jsonb, -- strings
  role_at_centre text,
  email text,
  phone text,
  google_scholar text,
  links jsonb not null default '[]'::jsonb,             -- [{label, url}]
  publications jsonb not null default '[]'::jsonb,      -- [{title, url}]
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by text
);

create index if not exists team_members_order_idx
  on public.team_members (group_name, display_order);

drop trigger if exists team_members_updated_at on public.team_members;
create trigger team_members_updated_at before update on public.team_members
  for each row execute function public.set_updated_at();

alter table public.team_members enable row level security;

-- The public sees published profiles only; administrators see everything.
drop policy if exists "public read team_members" on public.team_members;
create policy "public read team_members" on public.team_members
  for select using (is_published or public.is_admin());

drop policy if exists "admin insert team_members" on public.team_members;
create policy "admin insert team_members" on public.team_members
  for insert to authenticated with check (public.is_admin());

drop policy if exists "admin update team_members" on public.team_members;
create policy "admin update team_members" on public.team_members
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin delete team_members" on public.team_members;
create policy "admin delete team_members" on public.team_members
  for delete to authenticated using (public.is_admin());
