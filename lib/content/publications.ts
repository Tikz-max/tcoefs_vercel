import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { getTeamProfiles } from "@/lib/content/team";
import { cleanDoi, slugOf, type PublicationRecord } from "@/lib/publications/shared";
import { featuredPublications } from "@/lib/publications/featured";

// The public repository: records added in Admin > Publications, plus the
// publication links researchers listed on their profiles (when the same DOI
// or link is not already in the database).

function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (i, init) => fetch(i, { ...init, next: { revalidate: 300 } } as RequestInit) },
  });
}

const list = (v: unknown) => (Array.isArray(v) ? (v as string[]) : []);

async function fromDatabase(): Promise<PublicationRecord[]> {
  try {
    const db = publicClient();
    if (!db) return [];
    const { data, error } = await db.from("publications").select("*").eq("is_published", true);
    if (error || !data) return [];
    return data.map((r) => ({ ...r, authors: list(r.authors), member_slugs: list(r.member_slugs), keywords: list(r.keywords) })) as PublicationRecord[];
  } catch {
    return [];
  }
}

export const getPublications = cache(async (): Promise<PublicationRecord[]> => {
  const [fromDb, team] = await Promise.all([fromDatabase(), getTeamProfiles()]);
  // Built-in papers: a database record with the same DOI wins, but keeps any
  // details it lacks (abstract, PDF, licence...) from the built-in entry.
  const builtByDoi = new Map(featuredPublications.map((f) => [f.doi?.toLowerCase() ?? f.id, f]));
  const db = fromDb.map((r) => {
    const f = r.doi ? builtByDoi.get(r.doi.toLowerCase()) : undefined;
    if (!f) return r;
    builtByDoi.delete(r.doi!.toLowerCase());
    const merged = { ...f, ...Object.fromEntries(Object.entries(r).filter(([, v]) => v !== null && v !== "" && !(Array.isArray(v) && v.length === 0))) };
    return merged as PublicationRecord;
  });
  db.push(...builtByDoi.values());
  const seen = new Set(db.flatMap((p) => [p.doi?.toLowerCase(), p.url].filter(Boolean) as string[]));
  const fromProfiles: PublicationRecord[] = [];
  for (const person of team) {
    for (const [i, pub] of (person.publications ?? []).entries()) {
      if (!pub.url && !pub.title) continue;
      const doi = cleanDoi(pub.url);
      const key = doi?.toLowerCase() ?? pub.url ?? `${person.slug}-${i}`;
      const existing = fromProfiles.find((p) => (p.doi?.toLowerCase() ?? p.url) === key);
      if (existing) {
        if (!existing.member_slugs.includes(person.slug)) existing.member_slugs.push(person.slug);
        continue;
      }
      if (seen.has(key)) continue;
      fromProfiles.push({
        id: `profile-${person.slug}-${i}`,
        title: pub.title || "Publication",
        authors: [],
        member_slugs: [person.slug],
        year: null,
        type: "Journal article",
        venue: null,
        volume: null,
        issue: null,
        pages: null,
        doi,
        url: doi ? null : pub.url ?? null,
        pdf_url: null,
        abstract: null,
        keywords: [],
        is_published: true,
      });
    }
  }
  return [...db, ...fromProfiles].sort(
    (a, b) => (b.year ?? 0) - (a.year ?? 0) || (b.published_on ?? "").localeCompare(a.published_on ?? "") || a.title.localeCompare(b.title),
  );
});

/** Records that have enough detail for their own page. */
export const hasPage = (p: PublicationRecord) => !p.id.startsWith("profile-");

export async function getPublication(slug: string) {
  return (await getPublications()).find((p) => hasPage(p) && slugOf(p) === slug);
}
