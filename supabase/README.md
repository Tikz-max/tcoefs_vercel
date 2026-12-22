# Supabase Database Setup for TCoEFS Admin

This directory contains the database schema for the TCoEFS admin content management system.

## Admin content upgrade (run `cms.sql`)

`cms.sql` is the second setup step. Run it once in **SQL Editor** (it is safe to
run again). It:

1. Creates the administrator allow-list (`admin_github_users`) and the
   `is_admin()` check. **Edit the username list at the top before running** and
   make sure your own GitHub username is in it.
2. Creates `hero_slides` (homepage pictures) and `site_stats` (homepage figures)
   with the current content pre-filled.
3. Replaces the old "any signed-in user may edit" rules with
   "administrators only" on every content table. The public can still read.

To add another administrator later, run:

```sql
insert into public.admin_github_users (username) values ('their-github-username');
```

Also add the same name to the `NEXT_PUBLIC_AUTHORIZED_ADMINS` environment
variable in Vercel (comma separated), then redeploy.

## Shared centre login (run `centre-login.sql`)

Lets the team sign in to `/admin` with the centre email
(`info.tcoefs@gmail.com`) and one shared password, instead of GitHub. Run it
after `cms.sql`. Then:

1. In Supabase, check **Authentication > Sign In / Providers > Email** is on
   and **Confirm email** is on.
2. Open `/login`, keep the centre email, click **Email me a code**, and sign in
   with the code (or the link) from the centre inbox.
3. The dashboard asks for a password (at least 10 characters). From then on,
   sign in with the email and that password. **Password** in the dashboard
   header changes it; change it whenever someone with access leaves.

GitHub sign-in still works for the usernames in `admin_github_users`. To let
another email in, add it to `admin_emails` and to `NEXT_PUBLIC_AUTHORIZED_ADMINS`.

## Team and leadership profiles (run `team.sql`)

`team.sql` is the third setup step (run `cms.sql` first). It creates the
`team_members` table used by **Admin > Team**. After running it:

1. Open `/admin`, go to the **Team** tab and click **Import current team**. This
   copies the people the site shows today into the database. From then on the
   Leadership page, the profile pages, the homepage leadership block and the
   sitemap all read from this table.
2. Add, edit, hide (keeps the profile as a draft) or delete people there.
3. To bring in new Google Form submissions, download the responses as CSV and
   use **Import from Google Form**. Responses are matched to existing people by
   email (then by name); you choose which fields to take. New people are added
   as hidden drafts so you can add their photo before publishing.

Until the table exists and has at least one published profile, the site keeps
showing the built-in list in `lib/data/leadership.ts`.

## Publications repository (run `publications.sql`)

`publications.sql` creates the `publications` table used by **Admin >
Publications** and the public `/publications` page. In the admin, paste a DOI
and click **Fill in from DOI** to fetch the title, authors, journal and year
from Crossref. Until the table exists, `/publications` lists the publication
links on researchers' profiles.

## Events (run `events.sql`)

`events.sql` creates the `events` table used by **Admin > Events**, the
`/events` page, each event's own page (`/events/<slug>`), the homepage
"Coming up" banner and the box on Newsletters & Events. After running it,
open Admin > Events and click **Import current events** once. Until then the
site uses the built-in list in `lib/content/events.ts`. The older
`upcoming_events` table is no longer used.

## Newsletter sign-up (run `subscribers.sql`)

Creates the `subscribers` table behind the "Stay in touch" form (footer and
Events page) and **Admin > Subscribers**, where you can copy all addresses for
BCC or download a CSV for Mailchimp or Brevo. Visitors can only add
themselves; only administrators can read the list. Each subscriber has a
private unsubscribe link (`/unsubscribe?token=...`), included in the CSV.

## Spotlight and news (run `stories.sql`)

Creates the `stories` table behind **Admin > Spotlight & News**: the homepage
Spotlight cards and the "Latest from the Centre" tiles. After running it, click
**Import current content** in that tab. Until then the built-in items in
`lib/content/field.ts` are shown. The older `spotlight_cards` table is no
longer used.

## Shop (run `shop.sql`)

Creates the `products` and `shop_orders` tables behind `/shop`, **Admin >
Products** and **Admin > Orders**. Run it after `cms.sql`, then add products in
the admin. There is no built-in list: until a product is added the Shop page
says products are on the way.

Buyers do not pay online. An order is saved, staff confirm it by phone, and the
buyer pays by transfer or at pickup. Only administrators can read orders, which
hold buyers' names, phone numbers and addresses.

To get an email for each order, create a free account at resend.com, verify a
domain there, and set these in Vercel, then redeploy:

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Key from Resend. Keep it secret |
| `ORDER_EMAIL_FROM` | Sender on the verified domain, e.g. `TCoEFS Shop <shop@tcoefs-unijos.org>` |
| `ORDER_EMAIL_TO` | Who is told (comma separated). Default: tcoefs@unijos.edu.ng |

Without them orders still arrive in **Admin > Orders**; check it daily.

`tests/shop.sql` checks the script on a scratch Postgres database. Never run it
on the live one.

## Visitor statistics and Google Search Console

- Statistics: in Vercel open the project, then **Analytics** and **Speed
  Insights**, and click **Enable**. The site already sends the data.
- Search Console: add the property `https://www.tcoefs-unijos.org`, choose
  the **HTML tag** method, copy only the `content="..."` value into a Vercel
  environment variable `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, redeploy, click
  Verify, then submit `https://www.tcoefs-unijos.org/sitemap.xml`.

### Environment variables used by the admin

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Database and sign-in |
| `NEXT_PUBLIC_AUTHORIZED_ADMINS` | Comma-separated GitHub usernames allowed into `/admin` and the admin API routes |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | Uploads (pictures, PDFs) |
| `NEXT_PUBLIC_R2_PUBLIC_BASE_URL` | Public address of the R2 bucket; also allows uploaded pictures to be optimised |

### Troubleshooting GitHub sign-in (error 500 "unexpected_failure")

A JSON error like `{"code":500,"error_code":"unexpected_failure"...}` is returned
by Supabase itself, before the visitor returns to the site. The exact reason is
in **Supabase > Logs > Auth** (search around the time of the attempt). The usual
causes are:

- The GitHub account has no verified primary email. Add or verify one at
  github.com/settings/emails.
- Supabase is configured with a GitHub *App* instead of an *OAuth App*. A GitHub
  App must be granted **Account permissions > Email addresses: Read-only**.
- The Client ID or Client Secret saved under **Authentication > Providers >
  GitHub** is wrong or expired.
- A database trigger on `auth.users` is failing (the log names it).
- The GitHub OAuth App's callback URL must be exactly the one shown on the
  Supabase GitHub provider page (`https://<project>.supabase.co/auth/v1/callback`).

## Tables

The admin system uses three main tables:

1. **youtube_video** - Stores the YouTube video ID displayed below the counter
2. **spotlight_cards** - Stores spotlight cards (maximum 5)
3. **upcoming_event** - Stores the current upcoming event

## Setup Instructions

### Option 1: Using Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Click **New Query**
4. Copy the entire contents of `schema.sql`
5. Paste into the editor
6. Click **Run** to execute the SQL

### Option 2: Using Supabase CLI

If you have the Supabase CLI installed:

```bash
supabase db reset
```

Or apply the migration directly:

```bash
supabase db push
```

## Verification

After running the schema, verify the tables were created:

1. Go to **Table Editor** in Supabase Dashboard
2. You should see three tables:
   - `youtube_video`
   - `spotlight_cards`
   - `upcoming_event`

3. Check that default data was inserted:
   - `youtube_video` should have 1 row with video ID `katKpm79Zus`
   - `spotlight_cards` should have 4 rows (existing spotlights)
   - `upcoming_event` should have 1 row (USLGE delegation visit)

## Security

The schema includes Row Level Security (RLS) policies:

- **Public**: Can read all content (SELECT)
- **Authenticated users**: Can insert, update, and delete (admin verification happens in app logic)

## Schema Details

### youtube_video
- `id` (UUID, Primary Key)
- `video_id` (TEXT) - YouTube video ID
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)
- `updated_by` (TEXT) - Username/email of admin who updated

### spotlight_cards
- `id` (UUID, Primary Key)
- `title` (TEXT)
- `description` (TEXT)
- `image` (TEXT) - Main card image URL
- `images` (JSONB) - Array of image URLs for modal gallery
- `video_id` (TEXT, nullable) - Optional YouTube video ID for modal
- `full_content_title` (TEXT) - Full title shown in modal
- `full_content_text` (TEXT) - Full content text for modal
- `full_content_details` (JSONB) - Array of bullet points
- `display_order` (INTEGER) - Order in carousel
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)
- `updated_by` (TEXT)

**Note**: Maximum 5 spotlight cards. The admin UI enforces this limit.

### upcoming_event
- `id` (UUID, Primary Key)
- `title` (TEXT)
- `date_range` (TEXT) - e.g., "12th - 17th October 2025"
- `location` (TEXT)
- `link` (TEXT) - Link to event details (default: blog)
- `is_active` (BOOLEAN) - Only one event should be active at a time
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)
- `updated_by` (TEXT)

## Troubleshooting

### Tables already exist error
If you get an error about tables already existing, you can either:
1. Drop the tables first (⚠️ this will delete all data):
   ```sql
   DROP TABLE IF EXISTS youtube_video CASCADE;
   DROP TABLE IF EXISTS spotlight_cards CASCADE;
   DROP TABLE IF EXISTS upcoming_event CASCADE;
   ```
2. Or skip the creation and just insert default data

### Permission errors
Make sure you're running the SQL as the database owner or with sufficient privileges.

## Support

For questions or issues, contact the development team.