"use client";

import { useState } from "react";
import { ArrowUpRight, Download } from "lucide-react";
import { DataTable, Legend, LineChart, type Series } from "@/components/data/line-chart";
import { AREAS, formatValue, latest, longDate, suffix, wbUrl, type Indicator } from "@/lib/data/food-format";

export function seriesOf(ind: Indicator): Series[] {
  return AREAS.filter((a) => ind.series[a.key]?.length).map((a) => ({ ...a, points: ind.series[a.key]! }));
}

function downloadCsv(ind: Indicator, series: Series[]) {
  const years = [...new Set(series.flatMap((s) => s.points.map((p) => p[0])))].sort((a, b) => a - b);
  const head = ["Year", ...series.map((s) => s.name)].join(",");
  const rows = years.map((yr) => [yr, ...series.map((s) => s.points.find((p) => p[0] === yr)?.[1] ?? "")].join(","));
  const note = `"${ind.name}. Source: ${ind.sourceOrg}, via World Bank World Development Indicators. License: CC BY-4.0."`;
  const blob = new Blob([[note, head, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${ind.id}_Nigeria_SSA_World.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/**
 * One indicator laid out like an indicator page on the World Bank's data site:
 * the official title, the most recent values, a line chart or table, and the
 * source and licence.
 */
export function IndicatorPanel({ ind, heading = "h3" }: { ind: Indicator; heading?: "h2" | "h3" }) {
  const [view, setView] = useState<"line" | "table">("line");
  const series = seriesOf(ind);
  const all = series.flatMap((s) => s.points.map((p) => p[0]));
  const span = all.length ? `${Math.min(...all)}–${Math.max(...all)}` : "";
  const H = heading;

  return (
    <div>
      <H className="text-[1.375rem] font-semibold leading-snug text-ink sm:text-[1.5rem]">{ind.name}</H>
      <p className="mt-1 text-[0.875rem] text-[#5c656d]">
        {series.map((s) => s.name).join(", ")} · {span}
      </p>

      {/* Most recent value */}
      <dl className={`mt-5 divide-y divide-[#e1e4e7] border-y border-[#e1e4e7] sm:grid sm:divide-x sm:divide-y-0 ${series.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
        {series.map((s) => {
          const pt = latest(s.points);
          return (
            <div key={s.key} className="flex items-baseline justify-between gap-4 py-3 sm:block sm:px-5 sm:py-3.5 sm:first:pl-0">
              <dt className="flex items-center gap-2 text-[0.8125rem] text-[#4b535a]">
                <svg aria-hidden="true" width="14" height="6" className="shrink-0">
                  <line x1="0" x2="14" y1="3" y2="3" stroke={s.color} strokeWidth="2" strokeDasharray={s.dash ? "3 2" : undefined} />
                </svg>
                {s.name}
              </dt>
              <dd className="text-[1.25rem] font-semibold leading-none text-ink tabular-nums sm:mt-1.5 sm:text-[1.625rem]">
                {pt ? (
                  <>
                    {formatValue(pt[1], ind.format)}
                    <span className="text-[0.6em] font-medium">{suffix(ind.format)}</span>
                    <span className="ml-1.5 text-[0.8125rem] font-normal text-[#6b737b]">({pt[0]})</span>
                  </>
                ) : (
                  "–"
                )}
              </dd>
            </div>
          );
        })}
      </dl>
      <p className="mt-1.5 text-[0.75rem] text-[#6b737b]">Most recent value, with its year</p>

      {/* View and actions */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#e1e4e7]">
        <div role="tablist" aria-label="View" className="flex gap-5">
          {(["line", "table"] as const).map((v) => (
            <button
              key={v}
              role="tab"
              type="button"
              aria-selected={view === v}
              onClick={() => setView(v)}
              className={`-mb-px border-b-2 pb-2 text-[0.875rem] font-semibold capitalize transition-colors ${view === v ? "border-[#1a5fa8] text-ink" : "border-transparent text-[#6b737b] hover:text-ink"}`}
            >
              {v}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-4 pb-2 text-[0.8125rem] font-semibold">
          <button type="button" onClick={() => downloadCsv(ind, series)} className="inline-flex items-center gap-1.5 text-[#1a5fa8] hover:underline">
            <Download aria-hidden="true" className="size-3.5" /> CSV
          </button>
          <a href={wbUrl(ind.id)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#1a5fa8] hover:underline">
            World Bank <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </a>
        </div>
      </div>

      <div className="mt-4">
        {view === "line" ? (
          <>
            <Legend series={series} />
            <div className="mt-3">
              <LineChart series={series} format={ind.format} unit={ind.unit} title={ind.name} zeroBased={ind.format !== "index"} />
            </div>
          </>
        ) : (
          <DataTable series={series} format={ind.format} caption={ind.name} />
        )}
      </div>

      <div className="mt-5 space-y-1.5 border-t border-[#e1e4e7] pt-4 text-[0.8125rem] leading-relaxed text-[#4b535a]">
        <p>{ind.what}{ind.note ? ` ${ind.note}` : ""}</p>
        <p>
          <span className="font-semibold text-ink">Source:</span> {ind.sourceOrg}, via World Bank World Development Indicators.{" "}
          <span className="font-semibold text-ink">License:</span>{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">
            CC BY-4.0
          </a>
          {ind.updated ? `. Last updated ${longDate(ind.updated)}.` : "."}
        </p>
      </div>
    </div>
  );
}
