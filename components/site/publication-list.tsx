"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, Copy, ExternalLink, FileText, Quote, Search, X } from "lucide-react";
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
    <div className="mt-4 rounded-[8px] bg-mist p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" aria-label="Citation format" className="flex gap-1">
          {(["apa", "bibtex"] as const).map((f) => (
            <button key={f} role="tab" aria-selected={format === f} onClick={() => setFormat(f)} className={`rounded-full px-3 py-1 text-[0.8rem] font-semibold ${format === f ? "bg-forest text-white" : "text-stone hover:text-ink"}`}>
              {f === "apa" ? "APA" : "BibTeX"}
            </button>
          ))}
        </div>
        <button onClick={copy} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[0.8rem] font-semibold text-ink">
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

  const select = "h-11 rounded-full border border-ink/15 bg-white px-4 text-[0.9rem] text-ink focus:border-pine focus:outline-none";

  return (
    <div>
      {!fixedMember && (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search publications</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-stone" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by title, author, journal, keyword or DOI" className="h-12 w-full rounded-full border border-ink/15 bg-white pl-11 pr-11 text-[0.95rem] focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/20" />
            {q && (
              <button onClick={() => setQ("")} aria-label="Clear search" className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-stone hover:text-ink">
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
        {shown.length} of {items.length} {items.length === 1 ? "record" : "records"}
      </p>

      <ol className="mt-4 space-y-3">
        {shown.map((p, idx) => {
          const link = linkOf(p);
          const page = pages[p.id];
          const showYear = !fixedMember && !year && (idx === 0 || shown[idx - 1].year !== p.year);
          return (
            <li key={p.id} className="space-y-3">
              {showYear && (
                <h3 className={`flex items-baseline gap-3 font-display text-[1.6rem] font-bold tracking-[-0.02em] text-ink ${idx === 0 ? "" : "pt-8"}`}>
                  {p.year ?? "Undated"}
                  <span className="text-[0.95rem] font-medium text-stone">
                    {shown.filter((x) => x.year === p.year).length} {shown.filter((x) => x.year === p.year).length === 1 ? "record" : "records"}
                  </span>
                </h3>
              )}
            <div className="rounded-[8px] border border-black/[0.06] bg-white p-6 sm:p-7">
              <div className="flex flex-wrap items-center gap-2 text-[0.8rem]">
                <span className="rounded-full bg-mist px-2.5 py-1 font-semibold text-pine">{p.article_type ?? p.type}</span>
                {p.year && <span className="font-semibold text-stone">{p.year}</span>}
                {p.pdf_url && <span className="rounded-full bg-lime px-2.5 py-1 font-semibold text-ink">Open access</span>}
              </div>
              <h3 className="mt-3 font-display text-[1.25rem] font-bold leading-snug tracking-[-0.02em] text-ink">
                {page ? (
                  <Link href={`/publications/${page}`} className="hover:text-pine">{p.title}</Link>
                ) : link ? (
                  <a href={link} target="_blank" rel="noopener noreferrer" className="hover:text-pine">{p.title}</a>
                ) : (
                  p.title
                )}
              </h3>
              {p.authors.length > 0 && <p className="mt-1.5 text-[0.95rem] text-stone">{p.authors.join("; ")}</p>}
              {p.venue && (
                <p className="mt-1 text-[0.95rem] italic text-stone">
                  {p.venue}
                  {p.volume && `, ${p.volume}`}
                  {p.issue && `(${p.issue})`}
                  {p.pages && `, ${p.pages}`}
                </p>
              )}
              {p.abstract && <p className="mt-3 line-clamp-3 max-w-3xl text-[0.95rem] leading-relaxed text-ink/75">{p.abstract}</p>}
              {p.member_slugs.length > 0 && (
                <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[0.875rem]">
                  <span className="text-stone">TCoEFS:</span>
                  {p.member_slugs.map((s) => names[s] && (
                    <Link key={s} href={`/about/leadership/${s}`} className="font-semibold text-pine underline-offset-4 hover:underline">{names[s]}</Link>
                  ))}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                {page && (
                  <Link href={`/publications/${page}`} className="inline-flex h-9 items-center gap-1.5 rounded-[4px] bg-forest px-3.5 text-[0.85rem] font-semibold text-white">
                    {p.abstract ? "Abstract and details" : "Details"} <ArrowRight className="size-3.5" />
                  </Link>
                )}
                {p.doi && (
                  <a href={link!} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-[4px] border border-ink/15 px-3.5 text-[0.85rem] font-semibold text-ink hover:border-ink">
                    DOI {p.doi} <ExternalLink className="size-3.5" />
                  </a>
                )}
                {!p.doi && link && (
                  <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-[4px] border border-ink/15 px-3.5 text-[0.85rem] font-semibold text-ink hover:border-ink">
                    View publication <ExternalLink className="size-3.5" />
                  </a>
                )}
                {p.pdf_url && (
                  <a href={p.pdf_url} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-[4px] border border-ink/15 px-3.5 text-[0.85rem] font-semibold text-ink hover:border-ink">
                    <FileText className="size-3.5" /> PDF
                  </a>
                )}
                <button onClick={() => setCiting((c) => (c === p.id ? null : p.id))} aria-expanded={citing === p.id} className="inline-flex h-9 items-center gap-1.5 rounded-[4px] border border-ink/15 px-3.5 text-[0.85rem] font-semibold text-ink hover:border-ink">
                  <Quote className="size-3.5" /> Cite
                </button>
              </div>
              {citing === p.id && <CiteBox p={p} />}
            </div>
            </li>
          );
        })}
      </ol>
      {shown.length === 0 && <p className="mt-6 rounded-[8px] bg-white p-8 text-center text-stone">No records match. Try fewer words or clear a filter.</p>}
    </div>
  );
}
