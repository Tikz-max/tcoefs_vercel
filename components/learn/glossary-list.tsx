"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { GLOSSARY_SORTED, glossaryById } from "@/lib/content/glossary";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** The glossary with a filter box and A to Z jump links. */
export function GlossaryList() {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const n = norm(q.trim());
    if (!n) return GLOSSARY_SORTED;
    return GLOSSARY_SORTED.filter((g) => norm(`${g.term} ${g.short} ${g.more ?? ""}`).includes(n));
  }, [q]);
  const letters = [...new Set(GLOSSARY_SORTED.map((g) => g.term[0].toUpperCase()))];
  const firstOf = (l: string) => list.find((g) => g.term[0].toUpperCase() === l)?.id;

  return (
    <div>
      <div className="sticky top-[4.75rem] z-10 -mx-5 border-b border-line bg-white/95 px-5 py-3 backdrop-blur sm:mx-0 sm:rounded-[8px] sm:border sm:px-5 sm:py-4">
        <label htmlFor="glossary-q" className="sr-only">
          Find a term
        </label>
        <div className="relative">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-stone" />
          <input
            id="glossary-q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Find a term, e.g. stunting"
            className="h-12 w-full rounded-md border border-[#c6cdc4] bg-white pl-11 pr-11 text-[1rem] text-ink outline-none focus:border-forest focus:ring-2 focus:ring-forest/20"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ("")}
              aria-label="Clear"
              className="absolute right-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center text-stone hover:text-ink"
            >
              <X className="size-5" />
            </button>
          )}
        </div>
        <nav aria-label="Jump to letter" className="-mx-5 mt-2 flex gap-0.5 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:mt-3 sm:flex-wrap sm:gap-1 sm:px-0">
          {letters.map((l) => {
            const id = firstOf(l);
            return id ? (
              <a key={l} href={`#${id}`} className="grid size-9 shrink-0 place-items-center rounded-[4px] text-[0.875rem] font-semibold text-leaf hover:bg-mist">
                {l}
              </a>
            ) : (
              <span key={l} aria-hidden="true" className="grid size-9 shrink-0 place-items-center text-[0.875rem] text-line">
                {l}
              </span>
            );
          })}
        </nav>
      </div>

      <p aria-live="polite" className="sr-only">
        {list.length} {list.length === 1 ? "term" : "terms"}
      </p>
      {list.length === 0 && (
        <p className="mt-10 text-[1rem] text-stone">
          No term matches &ldquo;{q}&rdquo;. Try a shorter word, or{" "}
          <a href="mailto:info.tcoefs@gmail.com" className="font-semibold text-leaf underline">
            suggest a term
          </a>
          .
        </p>
      )}

      <dl className="mt-6 divide-y divide-line">
        {list.map((g) => (
          <div key={g.id} id={g.id} className="scroll-mt-48 py-7 target:bg-[#fbf7e8] sm:grid sm:grid-cols-12 sm:gap-8 sm:px-3">
            <dt className="text-[1.1875rem] font-bold leading-snug text-forest sm:col-span-4">{g.term}</dt>
            <dd className="mt-2 sm:col-span-8 sm:mt-0">
              <p className="text-[1.0625rem] leading-relaxed text-ink">{g.short}</p>
              {g.more && <p className="mt-3 text-[1rem] leading-relaxed text-stone">{g.more}</p>}
              {g.source && <p className="mt-3 text-[0.8125rem] text-stone">Source: {g.source}</p>}
              {(g.see || g.related?.length) && (
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.875rem]">
                  {g.see && (
                    <Link href={g.see.href} className="inline-flex min-h-9 items-center gap-1.5 font-semibold text-leaf hover:underline">
                      {g.see.label} <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                  )}
                  {g.related?.length ? (
                    <span className="text-stone">
                      See also:{" "}
                      {g.related
                        .map((r) => glossaryById(r))
                        .filter(Boolean)
                        .map((r, i) => (
                          <span key={r!.id}>
                            {i > 0 && ", "}
                            <a href={`#${r!.id}`} onClick={() => setQ("")} className="font-semibold text-leaf hover:underline">
                              {r!.term}
                            </a>
                          </span>
                        ))}
                    </span>
                  ) : null}
                </div>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
