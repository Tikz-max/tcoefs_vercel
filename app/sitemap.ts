import type { MetadataRoute } from "next";
import { getTeamProfiles } from "@/lib/content/team";
import { getEvents } from "@/lib/content/events-server";
import { getProducts } from "@/lib/content/shop-server";
import { getPublications, hasPage } from "@/lib/content/publications";
import { slugOf } from "@/lib/publications/shared";
import { SHOP_OPEN } from "@/lib/site";
import { STATES } from "@/lib/data/nigeria-states";
import { ALL_LESSONS } from "@/lib/content/learn";

const BASE = "https://www.tcoefs-unijos.org";

const routes = [
  "",
  "/about",
  "/about/leadership",
  "/about/facilities",
  "/programmes",
  "/programmes/postgraduate",
  "/programmes/research-innovation",
  "/programmes/training-extension",
  "/programmes/sheep-goat-breeding",
  "/research-innovation",
  "/training-capacity-building",
  "/enterprise-demonstration",
  "/partnerships",
  "/news/newsletters-events",
  "/resources",
  "/resources/uslge-africa-2026",
  "/gallery",
  "/events",
  ...(SHOP_OPEN ? ["/shop"] : []),
  "/videos",
  "/social",
  "/publications",
  "/data",
  "/learn",
  "/learn/glossary",
  "/faq",
  "/contact",
];

export const revalidate = 3600;

/** When a database record was last edited; built-in records have no such date. */
const lastEdit = (record: object) => {
  const at = (record as { updated_at?: string }).updated_at;
  return at ? { lastModified: at } : {};
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [leadershipProfiles, events, pubs, products] = await Promise.all([getTeamProfiles(), getEvents(), getPublications(), getProducts()]);
  return [
    ...routes.map((route) => ({
      url: `${BASE}${route}`,
      changeFrequency: "monthly" as const,
      priority: route === "" ? 1 : route === "/programmes/sheep-goat-breeding" || route === "/publications" ? 0.9 : 0.7,
    })),
    ...leadershipProfiles.map((profile) => ({
      url: `${BASE}/about/leadership/${profile.slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.4,
    })),
    ...pubs.filter(hasPage).map((p) => ({
      url: `${BASE}/publications/${slugOf(p)}`,
      ...lastEdit(p),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
    ...ALL_LESSONS.map((l) => ({
      url: `${BASE}/learn/${l.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...STATES.map((s) => ({
      url: `${BASE}/data/states/${s.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...products.map((p) => ({
      url: `${BASE}/shop/${p.slug}`,
      ...lastEdit(p),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...events.map((e) => ({
      url: `${BASE}/events/${e.slug}`,
      images: e.photos.slice(0, 5).map((src) => (src.startsWith("http") ? src : `${BASE}${src}`)),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
