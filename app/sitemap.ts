import type { MetadataRoute } from "next";
import { getTeamProfiles } from "@/lib/content/team";
import { getEvents } from "@/lib/content/events-server";
import { getPublications, hasPage } from "@/lib/content/publications";
import { slugOf } from "@/lib/publications/shared";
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
  "/videos",
  "/social",
  "/publications",
  "/data",
  "/learn",
  "/learn/glossary",
  "/cookies",
  "/contact",
];

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [leadershipProfiles, events, pubs] = await Promise.all([getTeamProfiles(), getEvents(), getPublications()]);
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
    ...events.map((e) => ({
      url: `${BASE}/events/${e.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
