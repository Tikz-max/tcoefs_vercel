"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Spark, makeFmt, pill } from "@/components/data/charts";
import { IndicatorPanel } from "@/components/data/indicator-panel";
import { IndicatorTable } from "@/components/data/indicator-table";
import { THEMES, anchor, clip, latest, type Indicator, type Theme } from "@/lib/data/food-format";

const MORE = [
  { href: "https://databank.worldbank.org/source/world-development-indicators", title: "DataBank", text: "Build your own tables from the World Development Indicators." },
  { href: "https://www.fao.org/faostat/en/#data/FS", title: "FAOSTAT", text: "FAO's suite of food security indicators, by country." },
  { href: "https://data.worldbank.org/country/nigeria", title: "Nigeria on World Bank Open Data", text: "Every indicator the World Bank holds for Nigeria." },
];

/**
 * The data page's working area, after an indicator page on data.worldbank.org:
 * the selected indicator in full, with the other indicators in a sidebar
 * beside it. The selection follows the address (#sn-itk-defc-zs), so a link
 * opens straight on an indicator.
 */
export function IndicatorExplorer({ indicators }: { indicators: Indicator[] }) {
  const [id, setId] = useState(indicators[0]?.id);
  const theme: Theme = indicators.find((i) => i.id === id)?.theme ?? "hunger";
  const group = indicators.filter((i) => i.theme === theme);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.slice(1);
      const hit = indicators.find((i) => anchor(i.id) === h);
      if (hit) setId(hit.id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [indicators]);

  const select = useCallback((next: string, scroll: boolean) => {
    setId(next);
    history.replaceState(null, "", `#${anchor(next)}`);
    if (scroll && top.current) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      top.current.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  }, []);

  const cur = indicators.find((i) => i.id === id) ?? indicators[0];
  if (!cur) return null;

  return (
    <>
      <div role="group" aria-label="Subject" className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {THEMES.map((t) => {
          const first = indicators.find((i) => i.theme === t.key);
          return first ? (
            <button key={t.key} type="button" aria-pressed={t.key === theme} onClick={() => select(first.id, false)} className={pill(t.key === theme)}>
              {t.name}
            </button>
          ) : null;
        })}
      </div>
      <IndicatorTable indicators={group} caption={`${THEMES.find((t) => t.key === theme)!.name}: indicators for Nigeria`} onSelect={(i) => select(i, true)} selected={cur.id} />

      <div ref={top} id={anchor(cur.id)} className="mt-14 grid scroll-mt-28 gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-8">
        <article className="min-w-0 rounded-[6px] border border-[#dde1e4] bg-white p-5 sm:p-7">
          <IndicatorPanel key={cur.id} ind={cur} heading="h3" />
        </article>

        <aside className="space-y-6" aria-label="Other indicators and more data">
          <nav aria-label="Indicators">
            <h3 className="text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[#5c656d]">{THEMES.find((t) => t.key === theme)!.name}</h3>
            <ul className="mt-3 space-y-1.5">
              {group.map((ind) => {
                const on = ind.id === cur.id;
                const ng = latest(ind.series.NGA);
                return (
                  <li key={ind.id}>
                    <button
                      type="button"
                      onClick={() => select(ind.id, false)}
                      aria-current={on || undefined}
                      className={`flex w-full items-center gap-3 rounded-[4px] border-l-[3px] px-3 py-2.5 text-left transition-colors ${on ? "border-[#1a5fa8] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)]" : "border-transparent bg-[#eceff1] hover:bg-[#e3e7ea]"}`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className={`block text-[0.8125rem] font-semibold leading-snug ${on ? "text-[#1a5fa8]" : "text-[#2b3238]"}`}>{ind.title}</span>
                        {ng && (
                          <span className="mt-0.5 block text-[0.75rem] text-[#6b737b] tabular-nums">
                            {makeFmt(ind.format)(ng[1])} ({ng[0]})
                          </span>
                        )}
                      </span>
                      <Spark points={clip(ind.series.NGA, 2000, 9999)} color={on ? "#1a5fa8" : "#7d878f"} w={64} h={22} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div>
            <h3 className="text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[#5c656d]">More data</h3>
            <ul className="mt-3 divide-y divide-[#dde1e4] rounded-[4px] border border-[#dde1e4] bg-white">
              {MORE.map((m) => (
                <li key={m.href}>
                  <a href={m.href} target="_blank" rel="noopener noreferrer" className="group block px-4 py-3 hover:bg-[#f6f8fa]">
                    <span className="flex items-center justify-between gap-2 text-[0.8125rem] font-semibold text-[#1a5fa8]">
                      {m.title}
                      <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0 text-[#8a9298] transition-colors group-hover:text-[#1a5fa8]" />
                    </span>
                    <span className="mt-0.5 block text-[0.75rem] leading-snug text-[#5c656d]">{m.text}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
