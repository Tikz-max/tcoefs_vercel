-- TCoEFS: events (Admin > Events, public /events and /events/<slug>)
--
-- Run once in Supabase: SQL Editor > New query > paste > Run.
-- Run cms.sql first (it creates is_admin() and set_updated_at()). Safe to re-run.
-- Then open /admin > Events and click "Import current events" to copy the
-- events the site shows today into the table.

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,               -- web address: /events/<slug>
  start_date text not null                 -- YYYY-MM-DD, or YYYY-MM when only the month is known
    check (start_date ~ '^\d{4}-\d{2}(-\d{2})?$'),
  end_date text
    check (end_date is null or end_date ~ '^\d{4}-\d{2}-\d{2}$'),
  time text,                               -- e.g. "2:00 pm to 3:00 pm WAT"
  kind text not null default 'Event',      -- Webinar, Workshop, Training, Visit...
  title text not null,
  place text not null default '',
  summary text not null default '',
  details text,                            -- longer description, paragraphs separated by blank lines
  topics jsonb not null default '[]'::jsonb,
  audience text,
  contact_name text,
  contact_email text,
  partners jsonb not null default '[]'::jsonb,
  flyer_url text,
  photos jsonb not null default '[]'::jsonb,
  video_id text,                           -- YouTube video id
  register_url text,                       -- shown only until the event has passed
  featured boolean not null default false, -- show on the homepage while upcoming
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by text
);

create index if not exists events_start_idx on public.events (start_date desc);

drop trigger if exists events_updated_at on public.events;
create trigger events_updated_at before update on public.events
  for each row execute function public.set_updated_at();

alter table public.events enable row level security;

drop policy if exists "public read events" on public.events;
create policy "public read events" on public.events
  for select using (is_published or public.is_admin());

drop policy if exists "admin insert events" on public.events;
create policy "admin insert events" on public.events
  for insert to authenticated with check (public.is_admin());

drop policy if exists "admin update events" on public.events;
create policy "admin update events" on public.events
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin delete events" on public.events;
create policy "admin delete events" on public.events
  for delete to authenticated using (public.is_admin());
