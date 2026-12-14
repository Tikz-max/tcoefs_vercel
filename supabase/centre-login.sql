-- TCoEFS: one shared centre login for the admin dashboard
--
-- Run this once in Supabase: SQL Editor > New query > paste > Run.
-- It is safe to run again. Run cms.sql first (it creates is_admin()).
--
-- What it does
--   Lets the centre's own email (info.tcoefs@gmail.com) sign in to /admin with
--   a password, as well as the GitHub accounts already allowed.
--   An email only counts once Supabase has confirmed it, which happens when
--   someone opens a code or link sent to that inbox, so knowing the address
--   is not enough.
--
-- Also check in Supabase: Authentication > Sign In / Providers > Email is on,
-- and "Confirm email" is on.

create table if not exists public.admin_emails (
  email text primary key check (email = lower(email))
);

insert into public.admin_emails (email) values
  ('info.tcoefs@gmail.com')
  -- , ('another.admin@example.org')
on conflict do nothing;

alter table public.admin_emails enable row level security;
-- No policies on purpose: nobody can read or edit this list through the API.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select
    -- 1. A GitHub account on the allow-list
    exists (
      select 1
      from auth.identities i
      join public.admin_github_users a
        on lower(a.username) = lower(
             coalesce(i.identity_data ->> 'user_name',
                      i.identity_data ->> 'preferred_username'))
      where i.user_id = auth.uid()
        and i.provider = 'github'
    )
    or
    -- 2. A confirmed email on the allow-list (the shared centre login)
    exists (
      select 1
      from auth.users u
      join public.admin_emails e on e.email = lower(u.email)
      where u.id = auth.uid()
        and u.email_confirmed_at is not null
    );
$$;

grant execute on function public.is_admin() to anon, authenticated;
