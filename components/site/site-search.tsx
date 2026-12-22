"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, CalendarDays, FileText, LayoutGrid, PlayCircle, ShoppingBasket, Search, User, X } from "lucide-react";

type Entry = { type: string; title: string; text: string; href: string; external?: boolean };

const ICONS: Record<string, typeof Search> = { Page: LayoutGrid, Person: User, Event: CalendarDays, Publication: FileText, Video: PlayCircle, Product: ShoppingBasket };
const SUGGESTIONS = ["Postgraduate", "Sheep and goats", "Publications", "Events", "Gallery", "Partnerships"];

let cache: Entry[] | null = null;

/** Site-wide search: pages, people, events, publications and videos. Ctrl/Cmd+K opens it. */
export function SiteSearch({ light = false }: { light?: boolean }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [entries, setEntries] = useState<Entry[]>(cache ?? []);
  const [active, setActive] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open || cache) return;
    fetch("/api/search-index")
      .then((r) => r.json())
      .then((d: Entry[]) => {
        cache = d;
        setEntries(d);
      })
      .catch(() => {});
  }, [open]);

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return entries
      .map((e) => {
        const title = e.title.toLowerCase();
        const hay = `${title} ${e.text.toLowerCase()} ${e.type.toLowerCase()}`;
        if (!terms.every((t) => hay.includes(t))) return null;
        const score = terms.reduce((s, t) => s + (title.startsWith(t) ? 6 : title.includes(t) ? 3 : 1), 0) + (e.type === "Page" ? 1 : 0);
        return { e, score };
      })
      .filter(Boolean)
      .sort((a, b) => b!.score - a!.score)
      .slice(0, 12)
      .map((r) => r!.e);
  }, [q, entries]);

  useEffect(() => {
    setActive(0);
  }, [q]);

  const go = (e: Entry) => {
    setOpen(false);
    if (e.external) window.open(e.href, "_blank", "noopener");
    else router.push(e.href);
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          aria-label="Search the site"
          className={`grid size-11 place-items-center rounded-full border transition-colors duration-150 ${light ? "border-white/30 text-white hover:bg-white/10" : "border-ink/15 text-ink hover:bg-mist"}`}
        >
          <Search className="size-[1.125rem]" />
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[90] bg-ink/50 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            inputRef.current?.focus();
          }}
          className="fixed left-1/2 top-[8vh] z-[95] flex max-h-[80vh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 flex-col overflow-hidden rounded-[8px] bg-white shadow-2xl data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:zoom-in-95"
        >
          <Dialog.Title className="sr-only">Search the site</Dialog.Title>
          <div className="flex items-center gap-3 border-b border-line px-5">
            <Search className="size-5 shrink-0 text-stone" />
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") (e.preventDefault(), setActive((a) => Math.min(a + 1, results.length - 1)));
                if (e.key === "ArrowUp") (e.preventDefault(), setActive((a) => Math.max(a - 1, 0)));
                if (e.key === "Enter" && results[active]) go(results[active]);
              }}
              placeholder="Search people, research, events, pages…"
              className="h-16 flex-1 bg-transparent text-[1.05rem] text-ink placeholder:text-stone focus:outline-none"
              role="combobox"
              aria-expanded={results.length > 0}
              aria-controls="search-results"
              aria-activedescendant={results[active] ? `sr-${active}` : undefined}
            />
            <Dialog.Close asChild>
              <button aria-label="Close search" className="grid size-9 place-items-center rounded-full text-stone hover:bg-mist hover:text-ink"><X className="size-4" /></button>
            </Dialog.Close>
          </div>
          <div className="overflow-y-auto p-2">
            {!q && (
              <div className="p-4">
                <p className="text-[0.85rem] font-medium text-stone">Try</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => setQ(s)} className="rounded-full bg-mist px-3.5 py-1.5 text-[0.9rem] font-medium text-ink hover:bg-[#e7ebe4]">{s}</button>
                  ))}
                </div>
              </div>
            )}
            {q && results.length === 0 && (
              <p className="p-6 text-center text-stone">
                {entries.length ? <>Nothing matches &ldquo;{q}&rdquo;. Try another word, or <Link href="/contact" onClick={() => setOpen(false)} className="font-semibold text-pine">ask us</Link>.</> : "Loading…"}
              </p>
            )}
            <ul id="search-results" role="listbox">
              {results.map((e, i) => {
                const Icon = ICONS[e.type] ?? LayoutGrid;
                return (
                  <li key={`${e.type}-${e.href}-${i}`} id={`sr-${i}`} role="option" aria-selected={i === active}>
                    <button
                      onMouseEnter={() => setActive(i)}
                      onClick={() => go(e)}
                      className={`flex w-full items-start gap-3 rounded-[8px] px-3 py-3 text-left ${i === active ? "bg-mist" : ""}`}
                    >
                      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-white text-pine ring-1 ring-line"><Icon className="size-4" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 font-semibold text-ink">
                          <span className="truncate">{e.title}</span>
                          {e.external && <ArrowUpRight className="size-3.5 shrink-0 text-stone" />}
                        </span>
                        <span className="mt-0.5 block truncate text-[0.875rem] text-stone">{e.type}{e.text ? ` · ${e.text}` : ""}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="hidden border-t border-line px-5 py-3 text-[0.8rem] text-stone sm:block">
            <kbd className="rounded bg-mist px-1.5 py-0.5">↑</kbd> <kbd className="rounded bg-mist px-1.5 py-0.5">↓</kbd> to move, <kbd className="rounded bg-mist px-1.5 py-0.5">Enter</kbd> to open, <kbd className="rounded bg-mist px-1.5 py-0.5">Ctrl K</kbd> anywhere to search
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
