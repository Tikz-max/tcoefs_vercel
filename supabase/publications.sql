-- TCoEFS: publications repository (Admin > Publications, public /publications)
--
-- Run once in Supabase: SQL Editor > New query > paste > Run.
-- Run cms.sql first (it creates is_admin() and set_updated_at()). Safe to re-run.

create table if not exists public.publications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  authors jsonb not null default '[]'::jsonb,       -- ["Okpanachi, U.", "Adeniyi, A. K."]
  member_slugs jsonb not null default '[]'::jsonb,  -- Centre researchers, by profile slug
  year integer,
  type text not null default 'Journal article'
    check (type in ('Journal article', 'Conference paper', 'Book chapter', 'Book',
                    'Report', 'Policy brief', 'Thesis', 'Proposal', 'Dataset', 'Other')),
  venue text,          -- journal, conference or publisher
  volume text,
  issue text,
  pages text,
  doi text unique,     -- bare DOI, e.g. 10.4314/nvj.v46i4.7
  url text,            -- landing page when there is no DOI
  pdf_url text,        -- open-access file, if any
  abstract text,
  keywords jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by text
);

create index if not exists publications_year_idx on public.publications (year desc);

drop trigger if exists publications_updated_at on public.publications;
create trigger publications_updated_at before update on public.publications
  for each row execute function public.set_updated_at();

alter table public.publications enable row level security;

drop policy if exists "public read publications" on public.publications;
create policy "public read publications" on public.publications
  for select using (is_published or public.is_admin());

drop policy if exists "admin insert publications" on public.publications;
create policy "admin insert publications" on public.publications
  for insert to authenticated with check (public.is_admin());

drop policy if exists "admin update publications" on public.publications;
create policy "admin update publications" on public.publications
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin delete publications" on public.publications;
create policy "admin delete publications" on public.publications
  for delete to authenticated using (public.is_admin());
