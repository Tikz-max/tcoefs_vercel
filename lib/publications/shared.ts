// Publication records, citation formatting and DOI lookup.
// Shared by the public repository, profile pages and the admin.

export const PUBLICATION_TYPES = [
  "Journal article",
  "Conference paper",
  "Book chapter",
  "Book",
  "Report",
  "Policy brief",
  "Thesis",
  "Proposal",
  "Dataset",
  "Other",
] as const;

export type PublicationType = (typeof PUBLICATION_TYPES)[number];

export type PublicationRecord = {
  id: string;
  title: string;
  authors: string[];
  member_slugs: string[];
  year: number | null;
  type: PublicationType;
  venue: string | null;
  volume: string | null;
  issue: string | null;
  pages: string | null;
  doi: string | null;
  url: string | null;
  pdf_url: string | null;
  abstract: string | null;
  keywords: string[];
  is_published: boolean;
};

export type PublicationInput = Omit<PublicationRecord, "id">;

export const emptyPublication = (): PublicationInput => ({
  title: "",
  authors: [],
  member_slugs: [],
  year: null,
  type: "Journal article",
  venue: null,
  volume: null,
  issue: null,
  pages: null,
  doi: null,
  url: null,
  pdf_url: null,
  abstract: null,
  keywords: [],
  is_published: true,
});

/** "https://doi.org/10.1/x", "doi: 10.1/x" -> "10.1/x" */
export function cleanDoi(value: string | null | undefined): string | null {
  if (!value) return null;
  const m = value.trim().match(/10\.\d{4,9}\/\S+/);
  return m ? m[0].replace(/[).,;]+$/, "") : null;
}

export const doiUrl = (doi: string) => `https://doi.org/${doi}`;

export function linkOf(p: Pick<PublicationRecord, "doi" | "url">) {
  return p.doi ? doiUrl(p.doi) : p.url ?? null;
}

const authorList = (authors: string[]) => {
  if (authors.length === 0) return "";
  if (authors.length === 1) return authors[0];
  if (authors.length <= 20) return `${authors.slice(0, -1).join(", ")}, & ${authors[authors.length - 1]}`;
  return `${authors.slice(0, 19).join(", ")}, ... ${authors[authors.length - 1]}`;
};

/** APA 7th edition reference (plain text). */
export function apa(p: PublicationRecord) {
  const year = `(${p.year ?? "n.d."}).`;
  const title = `${p.title.replace(/\.$/, "")}.`;
  const who = authorList(p.authors);
  const parts = who ? [`${who} ${year}`, title] : [title, year];
  if (p.venue) {
    let v = p.venue;
    if (p.volume) v += `, ${p.volume}`;
    if (p.issue) v += `(${p.issue})`;
    if (p.pages) v += `, ${p.pages}`;
    parts.push(`${v}.`);
  }
  const link = linkOf(p);
  if (link) parts.push(link);
  return parts.join(" ");
}

/** BibTeX entry. */
export function bibtex(p: PublicationRecord) {
  const first = (p.authors[0] ?? p.title).split(/[ ,]/)[0].toLowerCase().replace(/[^a-z]/g, "");
  const key = `${first || "tcoefs"}${p.year ?? ""}`;
  const kind = p.type === "Journal article" ? "article" : p.type === "Conference paper" ? "inproceedings" : p.type === "Book chapter" ? "incollection" : p.type === "Book" ? "book" : p.type === "Thesis" ? "phdthesis" : "misc";
  const field = (k: string, v: string | number | null | undefined) => (v ? `  ${k} = {${v}},\n` : "");
  const venueKey = kind === "article" ? "journal" : kind === "misc" ? "howpublished" : "booktitle";
  return (
    `@${kind}{${key},\n` +
    field("title", p.title) +
    field("author", p.authors.join(" and ")) +
    field("year", p.year) +
    field(venueKey, p.venue) +
    field("volume", p.volume) +
    field("number", p.issue) +
    field("pages", p.pages) +
    field("doi", p.doi) +
    field("url", p.doi ? undefined : p.url) +
    `}`
  );
}

type CrossrefWork = {
  title?: string[];
  author?: { given?: string; family?: string; name?: string }[];
  issued?: { "date-parts"?: number[][] };
  "container-title"?: string[];
  volume?: string;
  issue?: string;
  page?: string;
  type?: string;
  abstract?: string;
  subject?: string[];
  URL?: string;
};

const TYPE_MAP: Record<string, PublicationType> = {
  "journal-article": "Journal article",
  "proceedings-article": "Conference paper",
  "book-chapter": "Book chapter",
  book: "Book",
  report: "Report",
  dissertation: "Thesis",
  dataset: "Dataset",
};

/**
 * Looks a DOI up in Crossref (runs in the browser; Crossref allows it) and
 * returns the fields it found.
 */
export async function lookupDoi(doiInput: string): Promise<Partial<PublicationInput>> {
  const doi = cleanDoi(doiInput);
  if (!doi) throw new Error("That does not look like a DOI (it should start with 10.).");
  const res = await fetch(`https://api.crossref.org/works/${encodeURIComponent(doi)}`);
  if (res.status === 404) throw new Error("Crossref has no record of that DOI. Check it, or fill the details in by hand.");
  if (!res.ok) throw new Error("Crossref could not be reached. Try again in a moment.");
  const w: CrossrefWork = (await res.json()).message ?? {};
  const authors = (w.author ?? [])
    .map((a) => (a.family ? `${a.family}, ${(a.given ?? "").split(/\s+/).filter(Boolean).map((g) => `${g[0]}.`).join(" ")}`.trim().replace(/,$/, "") : a.name ?? ""))
    .filter(Boolean);
  const abstract = w.abstract ? w.abstract.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : null;
  return {
    doi,
    title: w.title?.[0]?.trim() ?? "",
    authors,
    year: w.issued?.["date-parts"]?.[0]?.[0] ?? null,
    venue: w["container-title"]?.[0] ?? null,
    volume: w.volume ?? null,
    issue: w.issue ?? null,
    pages: w.page ?? null,
    type: (w.type && TYPE_MAP[w.type]) || "Journal article",
    abstract,
    keywords: (w.subject ?? []).slice(0, 8),
  };
}
