import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { getResourcePublicUrl } from "@/lib/r2/resources";
import type { Newsletter, Resource } from "@/lib/types/database";

// The documents on /resources: files added in Admin > Resources and
// Admin > Newsletters (stored in Cloudflare R2), read on the server.
// Research papers belong in the research repository (/publications), so
// anything filed under "Publications" here is left out of this page.

export type LibraryDocument = {
  id: string;
  title: string;
  /** What the document is: Training manual, Presentation, Report... */
  kind: string;
  description: string;
  year: string;
  href: string;
  featured: boolean;
};

export type LibraryGroup = { key: string; title: string; eyebrow: string; lede: string; documents: LibraryDocument[] };

/** Library categories in page order; "Publications" is handled by /publications. */
const GROUPS: { category: string; title: string; eyebrow: string; lede: string; kind: string }[] = [
  {
    category: "Training Materials",
    eyebrow: "Training materials",
    title: "Manuals and *presentations.*",
    lede: "Course manuals, extension guides and talks from the Centre's trainings and lectures.",
    kind: "Training material",
  },
  {
    category: "Technical & Activity Reports",
    eyebrow: "Reports",
    title: "Technical and activity *reports.*",
    lede: "Project reports, monitoring updates and accounts of the Centre's work.",
    kind: "Report",
  },
  {
    category: "Policy Briefs",
    eyebrow: "Policy briefs",
    title: "Evidence for *policy.*",
    lede: "Short summaries of the Centre's research for decision-makers.",
    kind: "Policy brief",
  },
  {
    category: "Institutional Documents",
    eyebrow: "Institutional documents",
    title: "About the *Centre.*",
    lede: "Concept notes, strategies and official documents.",
    kind: "Document",
  },
  {
    category: "Media & Gallery",
    eyebrow: "Media",
    title: "Media *kits.*",
    lede: "Visual material about the Centre's work.",
    kind: "Media",
  },
];

export const PUBLICATIONS_CATEGORY = "Publications";

function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (i, init) => fetch(i, { ...init, next: { revalidate: 300 } } as RequestInit) },
  });
}

/**
 * A title as it should read on the page: without a trailing note of the
 * format ("— Slides Presentation"), which becomes the document's kind.
 */
export function tidy(title: string, fallbackKind: string): { title: string; kind: string } {
  const t = title.trim().replace(/\s+/g, " ");
  const m = t.match(/^(.*\S)\s*[—–-]\s*\(?(slides presentation|slide presentation|slides|presentation)\)?$/i);
  if (m) return { title: m[1], kind: "Presentation" };
  const manual = t.match(/^training manual\s*:\s*(.+)$/i);
  if (manual) return { title: manual[1], kind: "Training manual" };
  if (/\b(manual|handbook|guide)\b/i.test(t)) return { title: t, kind: "Training manual" };
  if (/\b(slides|presentation)\b/i.test(t)) return { title: t, kind: "Presentation" };
  return { title: t, kind: fallbackKind };
}

export const getLibrary = cache(async (): Promise<{ groups: LibraryGroup[]; newsletters: Newsletter[] }> => {
  const db = publicClient();
  if (!db) return { groups: [], newsletters: [] };
  const [res, nl] = await Promise.all([
    db.from("resources").select("*").order("display_order", { ascending: true }),
    db.from("newsletters").select("*").order("display_order", { ascending: true }),
  ]);
  const rows = ((res.data ?? []) as Resource[]).filter((r) => r.category !== PUBLICATIONS_CATEGORY && r.r2_key);
  const groups = GROUPS.map((g) => ({
    key: g.category,
    title: g.title,
    eyebrow: g.eyebrow,
    lede: g.lede,
    documents: rows
      .filter((r) => r.category === g.category)
      .sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || a.display_order - b.display_order)
      .map((r) => {
        const { title, kind } = tidy(r.title, g.kind);
        return {
          id: r.id,
          title,
          kind,
          description: r.description?.trim() ?? "",
          year: r.year,
          href: getResourcePublicUrl(r.r2_key),
          featured: r.is_featured,
        };
      }),
  })).filter((g) => g.documents.length > 0);
  return { groups, newsletters: ((nl.data ?? []) as Newsletter[]).filter((n) => n.r2_key) };
});
