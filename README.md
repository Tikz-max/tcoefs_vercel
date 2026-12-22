# TCoEFS website

Website of the TETFund Centre of Excellence in Food Security, University of Jos:
https://www.tcoefs-unijos.org

Next.js (App Router), React, Tailwind CSS 4, Supabase (content and sign-in),
Cloudflare R2 (uploads), hosted on Vercel. The blog is a separate project
(`tcoefs_blog`, https://blog.tcoefs-unijos.org).

## Run it

```bash
npm install
npm run dev
```

Without Supabase variables the site still runs and shows its built-in
content. `npm run typecheck`, `npm test` and `npm run build` should all pass
before you push; the build fails on type errors.

## Where things are

| Path | What it is |
| --- | --- |
| `app/` | Pages. One folder per address, e.g. `app/events/page.tsx` is `/events`. |
| `app/admin/` | The admin dashboard (GitHub sign-in, allow-listed users only). |
| `app/api/` | Admin upload and refresh routes, and `search-index` for site search. |
| `components/home/` | Homepage sections, in page order in `app/page.tsx`. |
| `components/site/` | Shared pieces: header and footer helpers, page hero, galleries, search, Ask widget, publications list. |
| `components/admin/` | Admin panels (team, publications, homepage pictures and figures). |
| `components/ui/` | Low-level interface primitives used by the admin and forms. |
| `lib/site.ts` | Contact details, social links and the **sitemap** (menu, mega menu and footer are built from it). |
| `lib/content/` | Content the pages read: homepage spotlights and news (`field.ts`), events archive (`events.ts`), gallery captions (`gallery.json`), videos, team and publications loaders. |
| `lib/data/leadership.ts` | Built-in team profiles, used until the team is imported into the database. |
| `lib/publications/shared.ts` | Citation formats (APA, BibTeX) and DOI lookup. |
| `public/field/` | The Centre's photographs (WebP), from its Facebook page. |
| `supabase/` | SQL to set up the database (see below). |
| `docs/` | Source documents. |

## Design

Space Grotesk for headings, DM Sans for text (shared with the blog). Colours
are tokens in `app/globals.css` (`forest`, `pine`, `lime`, `mist`, `ink`...).
Motion helpers are in `components/site/fx.tsx` and `components/site/motion.tsx`,
and respect the visitor's reduced-motion setting.

## Updating content

- **People:** Admin > Team (add, edit, hide, import Google Form responses).
- **Publications:** Admin > Publications (paste a DOI to fill in the details).
- **Homepage pictures and figures:** Admin > Homepage Pictures / Figures.
- **Events:** Admin > Events. Each event has its own shareable page at
  `/events/<web-address>`; tick "Feature on the homepage" for the banner under
  the homepage slider. Until events are imported, the built-in list in
  `lib/content/events.ts` is used.
- **Newsletters, resources:** their admin tabs.
- **Training slides from partners** (e.g. `/resources/uslge-africa-2026`): put
  the PDF and its slides as WebP images in `public/resources/<series>/` and
  describe the decks and sessions in `lib/content/training-slides.ts`. The
  series page, viewer, and the links from each event and lesson follow from it.
- **Spotlight and news tiles:** Admin > Spotlight & News.
- **Shop (hidden until `SHOP_OPEN` in `lib/site.ts` is `true`):** Admin > Products (items, prices, stock) and Admin > Orders.
  Setup and order emails: `supabase/README.md`, "Shop".
- **Newsletter subscribers:** Admin > Subscribers.
- **Videos and anything else:** edit
  `lib/content/field.ts` and `lib/content/videos.ts` (the videos page also
  loads the latest uploads from the YouTube channel automatically).
- **New photographs:** add WebP files to `public/field/gallery/` and an entry
  in `lib/content/gallery.json`.

## Database setup (Supabase, once)

Run these in Supabase > SQL Editor, in order: `schema.sql`, `cms.sql`,
`team.sql`, `publications.sql`, `events.sql`, `subscribers.sql`, `stories.sql`, `shop.sql`. Details and environment variables:
`supabase/README.md`.
