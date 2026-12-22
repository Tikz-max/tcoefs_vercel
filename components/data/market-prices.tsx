"use client";

import { useRef, useState } from "react";
import { pill } from "@/components/data/charts";
import { MARKET_HREF } from "@/lib/data/nigeria-states";
import items from "@/lib/data/market-prices.json";

type Item = { name: string; unit: string; group: string; now: number; before: number; change: number; zones: number[]; high: [string, number]; low: [string, number] };
const ITEMS = items as unknown as Item[];
const GROUPS = [...new Set(ITEMS.map((i) => i.group))];
const ZONE_NAMES = ["North Central", "North East", "North West", "South East", "South South", "South West"];
const naira = (v: number) => `₦${v.toLocaleString("en-GB")}`;
const moved = (v: number) => (Math.abs(v) < 0.05 ? "No change" : `${v > 0 ? "↑" : "↓"} ${Math.abs(v).toFixed(1)}%`);

/** What everyday foods sell for in Nigerian markets, by zone. */
export function MarketPrices() {
  const [group, setGroup] = useState(GROUPS[0]);
  const [name, setName] = useState(ITEMS[0].name);
  const detail = useRef<HTMLDivElement>(null);
  const pick = (n: string) => {
    setName(n);
    // On a phone the figures sit below the list, so bring them into view.
    if (matchMedia("(max-width: 1023px)").matches) {
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      requestAnimationFrame(() => detail.current?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" }));
    }
  };
  const list = ITEMS.filter((i) => i.group === group);
  const item = ITEMS.find((i) => i.name === name)!;
  const max = Math.max(...item.zones);
  const zones = ZONE_NAMES.map((z, i) => ({ z, v: item.zones[i] })).sort((a, b) => b.v - a.v);
  return (
    <div className="rounded-[6px] border border-[#dde1e4] bg-white p-4 sm:p-6">
      <h3 className="text-[1.0625rem] font-semibold leading-snug text-ink">Prices in Nigerian markets, May 2026</h3>
      <p className="mt-1 text-[0.875rem] leading-relaxed text-[#4b535a]">Average prices of {ITEMS.length} foods. Pick one to see where it costs most.</p>
      <div role="group" aria-label="Kind of food" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={g === group}
            onClick={() => {
              setGroup(g);
              setName(ITEMS.find((i) => i.group === g)!.name);
            }}
            className={pill(g === group)}
          >
            {g}
          </button>
        ))}
      </div>
      <div className="mt-5 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <div aria-hidden="true" className="flex justify-between gap-4 border-b border-[#dde1e4] px-3 pb-2 text-[0.75rem] font-semibold text-[#4b535a]">
            <span>Food</span>
            <span className="flex gap-4"><span>Price</span><span className="w-20 text-right">In a year</span></span>
          </div>
          <ul>
            {list.map((i) => {
              const on = i.name === name;
              return (
                <li key={i.name} className="border-b border-[#eceef0]">
                  <button type="button" aria-pressed={on} onClick={() => pick(i.name)} className={`flex min-h-11 w-full items-center justify-between gap-4 px-3 py-2 text-left text-[0.875rem] transition-colors ${on ? "bg-[#eaf1f9]" : "hover:bg-[#f3f5f7]"}`}>
                    <span className="min-w-0">
                      <span className="font-semibold text-ink">{i.name}</span> <span className="text-[0.75rem] text-[#6b737b]">{i.unit}</span>
                    </span>
                    <span className="flex shrink-0 gap-4 tabular-nums">
                      <span className="font-semibold text-ink">{naira(i.now)}</span>
                      <span className="w-20 text-right text-[#4b535a]">{moved(i.change)}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div ref={detail} aria-live="polite" className="scroll-my-6 lg:sticky lg:top-28 lg:self-start">
          <p className="text-[0.9375rem] font-semibold text-ink">
            {item.name} <span className="font-normal text-[#4b535a]">{item.unit}</span>
          </p>
          <p className="mt-2 font-display text-[2.5rem] font-bold leading-none tabular-nums text-ink sm:text-[3rem]">{naira(item.now)}</p>
          <p className="mt-2 text-[0.9375rem] text-[#2b3238]">
            {Math.abs(item.change) < 0.05 ? "The same as" : `${Math.abs(item.change).toFixed(1)}% ${item.change > 0 ? "more" : "less"} than`} a year before, when it was {naira(item.before)}.
          </p>
          <ul className="mt-5 space-y-2.5">
            {zones.map(({ z, v }) => (
              <li key={z} className="grid grid-cols-[6.75rem_1fr_4rem] items-center gap-2 text-[0.8125rem] sm:grid-cols-[7.5rem_1fr_4.5rem]">
                <span className="text-[#2b3238]">{z}</span>
                <span aria-hidden="true" className="h-3.5 rounded-r-[4px] bg-[#1a5fa8] transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${(v / max) * 100}%` }} />
                <span className="text-right font-semibold tabular-nums text-ink">{naira(v)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[4px] border border-[#dde1e4] bg-[#dde1e4] text-[0.8125rem]">
            {([["Dearest in", item.high], ["Cheapest in", item.low]] as const).map(([t, [st, v]]) => (
              <div key={t} className="bg-white p-3">
                <dt className="text-[#4b535a]">{t}</dt>
                <dd className="mt-0.5 text-[0.9375rem] font-semibold text-ink">{st}</dd>
                <dd className="tabular-nums text-[#2b3238]">{naira(v)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <p className="mt-6 border-t border-[#e6e9ec] pt-3 text-[0.75rem] leading-relaxed text-[#6b737b]">
        Source:{" "}
        <a href={MARKET_HREF} target="_blank" rel="noopener noreferrer" className="text-[#1a5fa8] underline underline-offset-2">National Bureau of Statistics, Selected Food Price Watch</a>
        , May 2026, the latest file in its data catalogue.
      </p>
    </div>
  );
}
