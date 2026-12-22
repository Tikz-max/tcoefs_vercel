"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { pill } from "@/components/data/charts";
import type { Point } from "@/lib/data/food-format";
import { NATIONAL_DIET_COST, SOURCES, STATES, layerById } from "@/lib/data/nigeria-states";

const PERIODS = [
  { label: "A day", days: 1, words: "a day" },
  { label: "A week", days: 7, words: "a week" },
  { label: "30 days", days: 30, words: "for 30 days" },
];
const LOCAL = layerById("diet-cost")!;
const naira = (v: number) => `₦${Math.round(v).toLocaleString("en-GB")}`;

/** What the cheapest healthy diet costs a household in each state, with a bar for every year nationally. */
export function DietCost({ points, cannot }: { points: Point[]; cannot?: Point }) {
  const [people, setPeople] = useState(5);
  const [days, setDays] = useState(30);
  const [place, setPlace] = useState("NG");
  const cost = LOCAL.v[place] ?? NATIONAL_DIET_COST;
  const gap = Math.round((cost / NATIONAL_DIET_COST - 1) * 100);
  const last = points[points.length - 1][0];
  const max = Math.max(...points.map((p) => p[1]));
  const step = "grid size-11 place-items-center rounded-[3px] bg-[#eef1f4] text-ink transition-colors hover:bg-[#e1e6eb] disabled:opacity-40";

  return (
    <div className="grid gap-8 rounded-[6px] border border-[#dde1e4] bg-white p-4 sm:p-6 lg:grid-cols-2 lg:gap-12">
      <div>
        <h3 className="text-[1.0625rem] font-semibold leading-snug text-ink">What would a healthy diet cost your household?</h3>
        <p className="mt-1 text-[0.875rem] leading-relaxed text-[#4b535a]">
          The cheapest mix of local foods that makes a healthy diet. Choose a state, the number of people and the time.
        </p>
        <label className="mt-5 block max-w-sm">
          <span className="text-[0.8125rem] font-semibold text-[#4b535a]">Where</span>
          <select value={place} onChange={(e) => setPlace(e.target.value)} className="mt-1.5 min-h-11 w-full rounded-[3px] border border-[#cfd5da] bg-white px-2.5 text-[0.9375rem] font-semibold">
            <option value="NG">Nigeria, average</option>
            {STATES.map((x) => (
              <option key={x.iso} value={x.iso}>{x.name}</option>
            ))}
          </select>
        </label>
        <div className="mt-4 flex flex-wrap items-end gap-x-8 gap-y-4">
          <div>
            <p id="diet-people" className="text-[0.8125rem] font-semibold text-[#4b535a]">People</p>
            <div role="group" aria-labelledby="diet-people" className="mt-1.5 flex items-center gap-2">
              <button type="button" aria-label="One person fewer" disabled={people <= 1} onClick={() => setPeople(people - 1)} className={step}>
                <Minus aria-hidden="true" className="size-4" />
              </button>
              <span className="w-9 text-center text-[1.25rem] font-semibold tabular-nums text-ink">{people}</span>
              <button type="button" aria-label="One person more" disabled={people >= 20} onClick={() => setPeople(people + 1)} className={step}>
                <Plus aria-hidden="true" className="size-4" />
              </button>
            </div>
          </div>
          <div role="group" aria-label="Time" className="flex gap-1.5">
            {PERIODS.map((p) => (
              <button key={p.days} type="button" aria-pressed={days === p.days} onClick={() => setDays(p.days)} className={pill(days === p.days)}>
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div aria-live="polite" className="mt-6 border-t border-[#e6e9ec] pt-5">
          <p className="font-display text-[2.5rem] font-bold leading-none tabular-nums text-ink sm:text-[3rem]">{naira(cost * people * days)}</p>
          <p className="mt-2 text-[0.9375rem] text-[#2b3238]">
            for {people} {people === 1 ? "person" : "people"} {PERIODS.find((p) => p.days === days)!.words}, at {LOCAL.year} prices
          </p>
          {place !== "NG" && (
            <p className="mt-1 text-[0.875rem] text-[#4b535a]">
              {gap === 0 ? "About the national average." : `${Math.abs(gap)}% ${gap > 0 ? "above" : "below"} the national average.`}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col">
        <p className="text-[0.9375rem] font-semibold text-ink">How the cost has risen</p>
        <p className="mt-0.5 text-[0.8125rem] text-[#4b535a]">Naira for one adult a day, national average for each year, not adjusted for inflation</p>
        <ul className="mt-4 flex min-h-[13rem] flex-1 items-stretch gap-1.5 border-b border-[#aeb5bb] sm:gap-2">
          {points.map(([yr, v]) => {
            const on = yr === last;
            return (
              <li key={yr} className="flex min-w-0 flex-1 flex-col justify-end">
                <span className="sr-only">{yr}: </span>
                <span className={`mb-1 text-center text-[0.6875rem] tabular-nums sm:text-[0.75rem] ${on ? "font-bold text-ink" : "text-[#6b737b]"}`}>{Math.round(v).toLocaleString("en-GB")}</span>
                <span aria-hidden="true" className={`mx-auto block w-full max-w-10 rounded-t-[4px] ${on ? "bg-[#1a5fa8]" : "bg-[#a7c4e2]"}`} style={{ height: `${(v / max) * 176}px` }} />
              </li>
            );
          })}
        </ul>
        <div aria-hidden="true" className="mt-1.5 flex gap-1.5 text-[0.6875rem] text-[#6b737b] tabular-nums sm:gap-2 sm:text-[0.75rem]">
          {points.map(([yr]) => (
            <span key={yr} className="flex-1 text-center">{yr}</span>
          ))}
        </div>
        {cannot && (
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-[#2b3238]">
            In {cannot[0]}, <strong>{cannot[1].toFixed(1)}%</strong> of Nigerians could not afford this diet.
          </p>
        )}
      </div>
      <p className="border-t border-[#e6e9ec] pt-3 text-[0.75rem] leading-relaxed text-[#6b737b] lg:col-span-2">
        Sources:{" "}
        <a href={SOURCES.diet.href} target="_blank" rel="noopener noreferrer" className="text-[#1a5fa8] underline underline-offset-2">National Bureau of Statistics, {LOCAL.year}</a>
        {" "}for the calculator; FAO and World Bank, Food Prices for Nutrition, for the yearly figures. Costs are for an adult, so a household with young children would need less.
      </p>
    </div>
  );
}
