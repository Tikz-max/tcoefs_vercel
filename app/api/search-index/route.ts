import { NextResponse } from "next/server";
import { navItems } from "@/lib/site";
import { getTeamProfiles } from "@/lib/content/team";
import { getPublications, hasPage } from "@/lib/content/publications";
import { slugOf } from "@/lib/publications/shared";
import { eventDate } from "@/lib/content/events";
import { getEvents } from "@/lib/content/events-server";
import { priceLabel } from "@/lib/content/shop";
import { getProducts } from "@/lib/content/shop-server";
import { featuredVideos } from "@/lib/content/videos";
import { SLIDE_SERIES, deckHref } from "@/lib/content/training-slides";

export const revalidate = 3600;

export type SearchEntry = { type: string; title: string; text: string; href: string; external?: boolean };

/** Everything the site-wide search can find, as one small JSON list. */
export async function GET() {
  const [team, pubs, events, products] = await Promise.all([getTeamProfiles(), getPublications(), getEvents(), getProducts()]);
  const entries: SearchEntry[] = [
    { type: "Page", title: "Home", text: "TETFund Centre of Excellence in Food Security, University of Jos", href: "/" },
    { type: "Page", title: "Contact", text: "Email, phone, address and enquiry form", href: "/contact" },
    ...navItems.flatMap((item) =>
      item.children
        ? item.children.map((c) => ({ type: "Page", title: c.label, text: c.description ?? "", href: c.href, external: c.external }))
        : [{ type: "Page", title: item.label, text: item.intro ?? "", href: item.href! }],
    ),
    ...team.map((p) => ({
      type: "Person",
      title: p.name,
      text: [p.roleAtCentre ?? p.role, p.specialization, ...(p.researchInterests ?? [])].filter(Boolean).join(" · "),
      href: `/about/leadership/${p.slug}`,
    })),
    ...events.map((e) => ({ type: "Event", title: e.title, text: `${eventDate(e)} · ${e.place}`, href: `/events/${e.slug}` })),
    ...products.map((p) => ({ type: "Product", title: p.name, text: [priceLabel(p), p.summary].filter(Boolean).join(" · "), href: `/shop/${p.slug}` })),
    ...pubs.map((p) => ({
      type: "Publication",
      title: p.title,
      text: [p.authors.slice(0, 3).join(", "), p.venue, p.year, p.doi].filter(Boolean).join(" · "),
      href: hasPage(p) ? `/publications/${slugOf(p)}` : p.doi ? `https://doi.org/${p.doi}` : p.url ?? "/publications",
      external: !hasPage(p) && Boolean(p.doi || p.url),
    })),
    ...featuredVideos.map((v) => ({ type: "Video", title: v.title, text: v.description ?? "", href: "/videos" })),
    ...SLIDE_SERIES.flatMap((s) => [
      { type: "Slides", title: s.title, text: s.summary, href: `/resources/${s.slug}` },
      ...s.decks.flatMap((d) =>
        d.sessions.map((x) => ({ type: "Slides", title: x.title, text: `${s.shortTitle}, Part ${d.part} · ${x.label}`, href: deckHref(s, d, x.from) })),
      ),
    ]),
  ];
  // de-duplicate pages listed twice in the menu
  const seen = new Set<string>();
  return NextResponse.json(entries.filter((e) => (seen.has(e.type + e.href + e.title) ? false : (seen.add(e.type + e.href + e.title), true))));
}
