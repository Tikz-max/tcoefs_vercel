import { fieldNotes, spotlights, type FieldNote, type Spotlight } from "@/lib/content/field";

export type StoryRow = {
  id: string;
  kind: "spotlight" | "news";
  label: string | null;
  date_label: string | null;
  title: string;
  body: string;
  image: string;
  alt: string;
  href: string | null;
  cta: string | null;
  display_order: number;
  is_published: boolean;
};
export type StoryInput = Omit<StoryRow, "id">;

export type Stories = { spotlights: Spotlight[]; news: FieldNote[] };
export const builtInStories: Stories = { spotlights, news: fieldNotes };

const byOrder = (a: StoryRow, b: StoryRow) => a.display_order - b.display_order;

const titleKey = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
/** A news row saved before news items had links keeps the built-in link for its title. */
const builtInLink = (title: string) => fieldNotes.find((n) => titleKey(n.title) === titleKey(title))?.href;

/** Database rows to the shapes the pages use; each kind falls back separately. */
export function rowsToStories(rows: StoryRow[]): Stories {
  const s = rows.filter((r) => r.kind === "spotlight" && r.is_published).sort(byOrder);
  const n = rows.filter((r) => r.kind === "news" && r.is_published).sort(byOrder);
  return {
    spotlights: s.length
      ? s.map((r) => ({ label: r.label ?? "", title: r.title, body: r.body, image: r.image, alt: r.alt, href: r.href || "/", cta: r.cta || "Find out more" }))
      : spotlights,
    news: n.length ? n.map((r) => ({ date: r.date_label ?? "", title: r.title, body: r.body, image: r.image, alt: r.alt, href: r.href || builtInLink(r.title) })) : fieldNotes,
  };
}

/** The built-in items as rows, for the admin's one-click import. */
export function builtInRows(): StoryInput[] {
  return [
    ...spotlights.map((s, i) => ({ kind: "spotlight" as const, label: s.label, date_label: null, title: s.title, body: s.body, image: s.image, alt: s.alt, href: s.href, cta: s.cta, display_order: i, is_published: true })),
    ...fieldNotes.map((n, i) => ({ kind: "news" as const, label: null, date_label: n.date, title: n.title, body: n.body, image: n.image, alt: n.alt, href: n.href ?? null, cta: null, display_order: i, is_published: true })),
  ];
}
