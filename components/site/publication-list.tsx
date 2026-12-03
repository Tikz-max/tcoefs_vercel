"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Copy, ExternalLink, FileText, LockOpen, Quote, Search, X } from "lucide-react";
import { CoverFrame } from "@/components/site/journal-cover";
import { apa, bibtex, linkOf, type PublicationRecord } from "@/lib/publications/shared";

type Person = { slug: string; name: string };

function CiteBox({ p }: { p: PublicationRecord }) {
  const [format, setFormat] = useState<"apa" | "bibtex">("apa");
  const [copied, setCopied] = useState(false);
  const text = format === "apa" ? apa(p) : bibtex(p);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard not available: the text is selectable */
    }
  };
  return (
    <div className="mt-4 rounded-md border border-line bg-[#fbfaf6] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" aria-label="Citation format" className="flex gap-1">
          {(["apa", "bibtex"] as const).map((f) => (
            <button key={f} role="tab" aria-selected={format === f} onClick={() => setFormat(f)} className={`rounded px-3 py-1 text-[0.8rem] font-semibold ${format === f ? "bg-forest text-white" : "text-stone hover:text-ink"}`}>
              {f === "apa" ? "APA" : "BibTeX"}
            </button>
          ))}
        </div>
        <button onClick={copy} className="inline-flex items-center gap-1.5 rounded border border-line bg-white px-3 py-1.5 text-[0.8rem] font-semibold text-ink">
          {copied ? <Check className="size-3.5 text-pine" /> : <Copy className="size-3.5" />} {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="mt-3 whitespace-pre-wrap break-words font-sans text-[0.875rem] leading-relaxed text-ink">{text}</pre>
      {p.authors.length === 0 && (
        <p className="mt-2 text-[0.8rem] text-stone">Full citation details are being added. Follow the link for the published version.</p>
      )}
    </div>
  );
}

/** Searchable, filterable list of publications with citations. */
export function PublicationList({ items, people, fixedMember, pages = {} }: { items: PublicationRecord[]; people: Person[]; fixedMember?: string; pages?: Record<string, string> }) {
  const [q, setQ] = useState("");
  // A keyword link from an article page arrives as ?q=...
  useEffect(() => {
    const k = new URLSearchParams(window.location.search).get("q");
    if (k) setQ(k);
  }, []);
  const [member, setMember] = useState(fixedMember ?? "");
  const [type, setType] = useState("");
  const [year, setYear] = useState("");
  const [citing, setCiting] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const names = useMemo(() => Object.fromEntries(people.map((p) => [p.slug, p.name])), [people]);
  const authorsInList = useMemo(() => people.filter((p) => items.some((i) => i.member_slugs.includes(p.slug))), [people, items]);
  const types = useMemo(() => [...new Set(items.map((i) => i.type))], [items]);
  const years = useMemo(() => [...new Set(items.map((i) => i.year).filter(Boolean))].sort((a, b) => (b as number) - (a as number)) as number[], [items]);

  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = items.filter((i) => {
    if (member && !i.member_slugs.includes(member)) return false;
    if (type && i.type !== type) return false;
    if (year && String(i.year) !== year) return false;
    if (!terms.length) return true;
    const hay = [i.title, i.venue, i.doi, ...i.authors, ...i.keywords, ...i.member_slugs.map((s) => names[s])].join(" ").toLowerCase();
    return terms.every((t) => hay.includes(t));
  });

  const select = "h-11 rounded-md border border-ink/15 bg-white px-3 text-[0.9rem] text-ink focus:border-pine focus:outline-none";

  return (
    <div>
      {!fixedMember && (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search publications</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-stone" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by title, author, journal, keyword or DOI" className="h-12 w-full rounded-md border border-ink/15 bg-white pl-11 pr-11 text-[0.95rem] focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/20" />
            {q && (
              <button onClick={() => setQ("")} aria-label="Clear search" className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded text-stone hover:text-ink">
                <X className="size-4" />
              </button>
            )}
          </label>
          <div className="flex flex-wrap gap-2">
            <select aria-label="Researcher" value={member} onChange={(e) => setMember(e.target.value)} className={select}>
              <option value="">All researchers</option>
              {authorsInList.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
            </select>
            {types.length > 1 && (
              <select aria-label="Type" value={type} onChange={(e) => setType(e.target.value)} className={select}>
                <option value="">All types</option>
                {types.map((t) => <option key={t}>{t}</option>)}
              </select>
            )}
            {years.length > 0 && (
              <select aria-label="Year" value={year} onChange={(e) => setYear(e.target.value)} className={select}>
                <option value="">All years</option>
                {years.map((y) => <option key={y}>{y}</option>)}
              </select>
            )}
          </div>
        </div>
      )}
      <p className="mt-5 text-[0.9rem] text-stone" aria-live="polite">
        {shown.length} of {items.length} {items.length === 1 ? "article" : "articles"}
      </p>

      <ol className="mt-2">
        {shown.map((p, idx) => {
          const link = linkOf(p);
          const page = pages[p.id];
          const showYear = !fixedMember && !year && (idx === 0 || shown[idx - 1].year !== p.year);
          const count = shown.filter((x) => x.year === p.year).length;
          const action = "inline-flex items-center gap-1.5 font-semibold text-pine underline-offset-4 hover:underline";
          return (
            <li key={p.id}>
              {showYear && (
                <h3 className="mt-10 flex items-baseline gap-4 border-b-2 border-ink pb-2 first:mt-6">
                  <span className="font-serif text-[1.75rem] font-semibold text-ink">{p.year ?? "Undated"}</span>
                  <span className="text-[0.85rem] text-stone">{count} {count === 1 ? "article" : "articles"}</span>
                </h3>
              )}
              <article className="grid grid-cols-[4.25rem_1fr] gap-5 border-b border-line py-6 sm:grid-cols-[5.5rem_1fr] sm:gap-7">
                <div>
                  {page ? (
                    <Link href={`/publications/${page}`} tabIndex={-1} aria-hidden="true"><CoverFrame p={p} size="sm" /></Link>
                  ) : (
                    <CoverFrame p={p} size="sm" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.72rem] font-semibold uppercase tracking-[0.1em]">
                    <span className="text-pine">{p.article_type ?? p.type}</span>
                    {p.pdf_url && (
                      <span className="inline-flex items-center gap-1 text-[#b4570b]"><LockOpen className="size-3" /> Open access</span>
                    )}
                  </p>
                  <h4 className="mt-1.5 font-serif text-[1.2rem] font-semibold leading-snug text-ink sm:text-[1.28rem]">
                    {page ? (
                      <Link href={`/publications/${page}`} className="hover:text-pine hover:underline hover:decoration-1 hover:underline-offset-4">{p.title}</Link>
                    ) : link ? (
                      <a href={link} target="_blank" rel="noopener noreferrer" className="hover:text-pine">{p.title}</a>
                    ) : (
                      p.title
                    )}
                  </h4>
                  {p.authors.length > 0 && <p className="mt-1.5 text-[0.92rem] text-ink/80">{p.authors.join(", ")}</p>}
                  {p.venue && (
                    <p className="mt-1 text-[0.9rem] text-stone">
                      <span className="font-serif italic text-ink/80">{p.venue}</span>
                      {p.volume && `, ${p.volume}`}
                      {p.issue && `(${p.issue})`}
                      {p.pages && `, ${p.pages}`}
                      {p.year && ` (${p.year})`}
                      {p.doi && (
                        <>
                          {" · "}
                          <a href={link!} target="_blank" rel="noopener noreferrer" className="break-all text-pine underline-offset-4 hover:underline">doi.org/{p.doi}</a>
                        </>
                      )}
                    </p>
                  )}
                  {p.member_slugs.length > 0 && (
                    <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[0.85rem]">
                      <span className="text-stone">TCoEFS:</span>
                      {p.member_slugs.map((s) => names[s] && (
                        <Link key={s} href={`/about/leadership/${s}`} className="text-ink underline decoration-ink/25 underline-offset-4 hover:text-pine hover:decoration-pine">{names[s]}</Link>
                      ))}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.875rem]">
                    {p.abstract && (
                      <button onClick={() => setOpen((o) => (o === p.id ? null : p.id))} aria-expanded={open === p.id} className={action}>
                        {p.article_type === "Comment" || p.type === "Book chapter" ? "Summary" : "Abstract"}
                        <ChevronDown className={`size-3.5 transition-transform ${open === p.id ? "rotate-180" : ""}`} />
                      </button>
                    )}
                    {page && <Link href={`/publications/${page}`} className={action}>Article page</Link>}
                    {p.pdf_url && (
                      <a href={p.pdf_url} target="_blank" rel="noopener noreferrer" className={action}><FileText className="size-3.5" /> PDF</a>
                    )}
                    {!p.doi && link && (
                      <a href={link} target="_blank" rel="noopener noreferrer" className={action}>Publisher <ExternalLink className="size-3.5" /></a>
                    )}
                    <button onClick={() => setCiting((c) => (c === p.id ? null : p.id))} aria-expanded={citing === p.id} className={action}>
                      <Quote className="size-3.5" /> Cite
                    </button>
                  </div>
                  {open === p.id && p.abstract && (
                    <p className="mt-4 max-w-3xl border-l-2 border-line pl-4 font-serif text-[1rem] leading-[1.7] text-ink/85">{p.abstract}</p>
                  )}
                  {citing === p.id && <CiteBox p={p} />}
                </div>
              </article>
            </li>
          );
        })}
      </ol>
      {shown.length === 0 && <p className="mt-6 rounded-md border border-line bg-white p-8 text-center text-stone">No records match. Try fewer words or clear a filter.</p>}
    </div>
  );
}
