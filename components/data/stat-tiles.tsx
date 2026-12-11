"use client";

import Link from "next/link";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, Maximize2, X } from "lucide-react";
import { LineChart } from "@/components/data/line-chart";
import { AREAS, formatValue, latest, suffix, type Indicator, type Point } from "@/lib/data/food-format";

/** Nigeria (solid) and world (dashed) trend in a tile, no axes. */
function Spark({ ng, wd }: { ng: Point[]; wd?: Point[] }) {
  const W = 240;
  const H = 56;
  const all = [...ng, ...(wd ?? [])];
  const x0 = Math.min(...all.map((p) => p[0]));
  const x1 = Math.max(...all.map((p) => p[0]));
  const lo = Math.min(...all.map((p) => p[1]));
  const hi = Math.max(...all.map((p) => p[1]));
  const sx = (v: number) => ((v - x0) / Math.max(1, x1 - x0)) * (W - 8) + 4;
  const sy = (v: number) => H - 4 - ((v - lo) / (hi - lo || 1)) * (H - 8);
  const path = (pts: Point[]) => pts.map((p, i) => `${i ? "L" : "M"}${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`).join("");
  const end = ng[ng.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-10 w-full sm:h-14" preserveAspectRatio="none" aria-hidden="true">
      {wd && wd.length > 1 && <path d={path(wd)} fill="none" stroke="#8a948c" strokeWidth={1.5} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />}
      <path d={path(ng)} fill="none" stroke="#0a7a46" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <circle cx={sx(end[0])} cy={sy(end[1])} r={3.5} fill="#0a7a46" />
    </svg>
  );
}

/**
 * Headline figures as cards. Each card opens a window with the full chart
 * (Nigeria, Sub-Saharan Africa and the world), its table and the source.
 */
export function StatTiles({ indicators, ids }: { indicators: Indicator[]; ids: string[] }) {
  const items = ids.map((id) => indicators.find((i) => i.id === id)).filter((i): i is Indicator => !!i && !!latest(i.series.NGA));
  const [open, setOpen] = useState<string | null>(null);
  const cur = items.find((i) => i.id === open);

  return (
    <Dialog.Root open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {items.map((ind) => {
          const ng = latest(ind.series.NGA)!;
          const wd = latest(ind.series.WLD);
          return (
            <li key={ind.id}>
              <button
                type="button"
                onClick={() => setOpen(ind.id)}
                className="group flex h-full w-full flex-col rounded-[20px] bg-white p-4 text-left sm:rounded-[24px] sm:p-7 text-ink ring-1 ring-black/[0.06] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-22px_rgba(11,42,28,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine "
                aria-label={`${ind.title}: ${formatValue(ng[1], ind.format)}${suffix(ind.format)} in Nigeria, ${ng[0]}. Open the chart.`}
              >
                <span className="flex items-start justify-between gap-2 sm:gap-3">
                  <span className="text-[0.8125rem] font-semibold leading-snug text-ink sm:text-[0.95rem]">{ind.title}</span>
                  <span aria-hidden="true" className="hidden size-9 shrink-0 place-items-center rounded-full bg-mist sm:grid text-pine transition-colors group-hover:bg-pine group-hover:text-white"><Maximize2 className="size-4" /></span>
                </span>
                <span className="mt-3 block font-display text-[2.125rem] sm:mt-5 sm:text-[3rem] font-bold leading-none tracking-[-0.03em] text-forest tabular-nums">
                  {formatValue(ng[1], ind.format)}
                  <span className="ml-0.5 text-[0.55em]">{suffix(ind.format)}</span>
                </span>
                <span className="mt-1.5 block text-[0.8125rem] text-stone sm:mt-2 sm:text-[0.875rem]">Nigeria, {ng[0]}</span>
                {wd && (
                  <span className="mt-2 inline-flex w-fit items-center rounded-full bg-mist px-2.5 py-1 text-[0.75rem] text-stone sm:px-3 sm:text-[0.8125rem]">
                    World: <span className="ml-1 font-semibold text-ink">{formatValue(wd[1], ind.format)}{suffix(ind.format)}</span>
                  </span>
                )}
                <span className="mt-auto block pt-4 sm:pt-6">
                  <Spark ng={ind.series.NGA!} wd={ind.series.WLD} />
                  <span className="mt-2 flex items-center gap-4 text-[0.75rem] text-stone">
                    <span className="hidden items-center gap-1.5 sm:flex"><span className="h-0.5 w-4 bg-[#0a7a46]" />Nigeria</span>
                    {wd && <span className="hidden items-center gap-1.5 sm:flex"><span className="h-0 w-4 border-t border-dashed border-[#8a948c]" />World</span>}
                    <span className="font-semibold text-pine sm:ml-auto">View trend</span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-ink/55 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-[90] max-h-[92svh] w-[min(46rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[28px] bg-white shadow-[0_24px_60px_-20px_rgb(0_0_0_/_0.45)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98]"
          aria-describedby={cur ? `desc-${cur.id}` : undefined}
        >
          {cur && (
            <>
              <div className="flex items-start justify-between gap-6 border-b border-line px-6 py-5 sm:px-8">
                <div>
                  <p className="eyebrow text-pine">Food security in numbers</p>
                  <Dialog.Title className="display mt-1 text-[1.75rem] leading-tight text-ink">{cur.title}</Dialog.Title>
                </div>
                <Dialog.Close className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-ink hover:bg-mist" aria-label="Close">
                  <X className="size-5" />
                </Dialog.Close>
              </div>
              <div className="px-6 py-6 sm:px-8">
                <p id={`desc-${cur.id}`} className="text-[0.9375rem] leading-relaxed text-stone">{cur.what}</p>
                <div className="mt-6">
                  <LineChart
                    series={AREAS.filter((a) => cur.series[a.key]?.length).map((a) => ({ ...a, points: cur.series[a.key]! }))}
                    format={cur.format}
                    unit={cur.unit}
                    title={cur.title}
                    zeroBased={cur.format !== "index"}
                  />
                </div>
                <p className="mt-5 border-t border-line pt-4 text-[0.8125rem] text-stone">
                  {cur.unit}. Source: {cur.source}.{cur.note ? ` ${cur.note}` : ""}
                </p>
                <Link
                  href={`/data#${cur.id.toLowerCase().replace(/\./g, "-")}`}
                  onClick={() => setOpen(null)}
                  className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-forest px-5 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-pine"
                >
                  All seven measures <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
