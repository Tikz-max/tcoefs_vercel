"use client";

import { useState } from "react";
import { pill } from "@/components/data/charts";
import { AREAS, latest, type AreaKey, type Indicator } from "@/lib/data/food-format";

const ASK: { id: string; button: string; who: string; tail: string }[] = [
  { id: "CoHD_headcount", button: "Healthy diet", who: "people", tail: "cannot afford a healthy diet" },
  { id: "SN.ITK.MSFI.ZS", button: "Food insecurity", who: "people", tail: "are not sure of getting enough good food" },
  { id: "SN.ITK.SVFI.ZS", button: "Severe food insecurity", who: "people", tail: "have run out of food, and at worst gone a day or more without eating" },
  { id: "SN.ITK.DEFC.ZS", button: "Undernourishment", who: "people", tail: "regularly get too little food energy" },
  { id: "SH.STA.STNT.ME.ZS", button: "Stunting", who: "children under five", tail: "are too short for their age" },
  { id: "SH.ANM.ALLW.ZS", button: "Anaemia", who: "women aged 15 to 49", tail: "are anaemic" },
];

/** A hundred figures, with as many filled as the share says. */
export function Hundred({ indicators }: { indicators: Indicator[] }) {
  const asks = ASK.filter((a) => latest(indicators.find((i) => i.id === a.id)?.series.NGA));
  const [id, setId] = useState(asks[0]?.id);
  const [area, setArea] = useState<AreaKey>("NGA");
  const ask = asks.find((a) => a.id === id);
  const ind = indicators.find((i) => i.id === id);
  if (!ask || !ind) return null;
  const has = AREAS.filter((a) => latest(ind.series[a.key]));
  const place = has.find((a) => a.key === area) ?? has[0];
  const [year, value] = latest(ind.series[place.key])!;
  const n = Math.round(value);
  const where = place.key === "NGA" ? "in Nigeria" : place.key === "SSF" ? "in Sub-Saharan Africa" : "worldwide";

  return (
    <div className="rounded-[6px] border border-[#dde1e4] bg-white p-4 sm:p-6">
      <div role="group" aria-label="Question" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {asks.map((a) => (
          <button key={a.id} type="button" aria-pressed={a.id === id} onClick={() => setId(a.id)} className={pill(a.id === id)}>
            {a.button}
          </button>
        ))}
      </div>
      <div className="mt-6 grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
        <div role="img" aria-label={`${n} of 100 figures filled in`} className="grid grid-cols-10 gap-x-1 gap-y-2 sm:grid-cols-20 sm:gap-x-2 sm:gap-y-4">
          {Array.from({ length: 100 }, (_, i) => (
            <svg key={i} viewBox="0 0 20 40" aria-hidden="true" className="mx-auto w-full max-w-[1.75rem] transition-[fill] duration-300 motion-reduce:transition-none" style={{ fill: i < n ? "#1a5fa8" : "#d5dbe0", transitionDelay: `${i * 5}ms` }}>
              <circle cx="10" cy="5.5" r="4.5" />
              <path d="M10 12c-4.4 0-7 2.4-7 6.4V26c0 1.1.8 1.8 1.7 1.8.5 0 1-.2 1.3-.5V37c0 1.4.9 2.4 2 2.4s2-1 2-2.4v-8 8c0 1.4.9 2.4 2 2.4s2-1 2-2.4v-9.7c.3.3.8.5 1.3.5.9 0 1.7-.7 1.7-1.8v-7.6c0-4-2.6-6.4-7-6.4z" />
            </svg>
          ))}
        </div>
        <div>
          <div aria-live="polite">
            <p className="font-display text-[3.25rem] font-bold leading-none tabular-nums text-ink">
              {n} <span className="text-[1.25rem] font-semibold text-[#4b535a]">of every 100</span>
            </p>
            <p className="mt-3 text-[1.0625rem] leading-relaxed text-[#2b3238]">
              {ask.who} {where} {ask.tail}.
            </p>
            <p className="mt-1 text-[0.8125rem] text-[#6b737b] tabular-nums">
              {value.toFixed(1)}% in {year}. {ind.source}.
            </p>
          </div>
          <div role="group" aria-label="Place" className="mt-5 border-t border-[#e6e9ec]">
            {has.map((a) => {
              const pt = latest(ind.series[a.key])!;
              const on = a.key === place.key;
              return (
                <button key={a.key} type="button" aria-pressed={on} onClick={() => setArea(a.key)} className={`flex min-h-11 w-full items-center justify-between gap-4 border-b border-l-[3px] border-b-[#e6e9ec] px-3 text-left text-[0.875rem] transition-colors ${on ? "border-l-[#1a5fa8] bg-[#eaf1f9] font-semibold text-ink" : "border-l-transparent text-[#3b434a] hover:bg-[#f3f5f7]"}`}>
                  <span>{a.name}</span>
                  <span className="tabular-nums">{pt[1].toFixed(1)}%</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
