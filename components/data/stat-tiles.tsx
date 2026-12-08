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
    <svg viewBox={`0 0 ${W} ${H}`} className="h-14 w-full" preserveAspectRatio="none" aria-hidden="true">
      {wd && wd.length > 1 && <path d={path(wd)} fill="none" stroke="rgb(255 255 255 / 0.45)" strokeWidth={1.5} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />}
      <path d={path(ng)} fill="none" stroke="#fff" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <circle cx={sx(end[0])} cy={sy(end[1])} r={3} fill="#fff" />
    </svg>
  );
}

/**
 * Headline figures as solid tiles (after fao.org's data cards). Each tile
 * opens a window with the full chart, its table and the source.
 */
export function StatTiles({ indicators, ids }: { indicators: Indicator[]; ids: string[] }) {
  const items = ids.map((id) => indicators.find((i) => i.id === id)).filter((i): i is Indicator => !!i && !!latest(i.series.NGA));
  const [open, setOpen] = useState<string | null>(null);
  const cur = items.find((i) => i.id === open);

  return (
    <Dialog.Root open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
      <ul className="grid gap-px bg-white/15 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((ind) => {
          const ng = latest(ind.series.NGA)!;
          const wd = latest(ind.series.WLD);
          return (
            <li key={ind.id} className="bg-forest">
              <button
                type="button"
                onClick={() => setOpen(ind.id)}
                className="group flex h-full w-full flex-col p-6 text-left text-white transition-colors duration-200 hover:bg-[#0f3826] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white sm:p-7"
                aria-label={`${ind.title}: ${formatValue(ng[1], ind.format)}${suffix(ind.format)} in Nigeria, ${ng[0]}. Open the chart.`}
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="kicker text-white/70">{ind.title}</span>
                  <Maximize2 aria-hidden="true" className="size-4 shrink-0 text-white/50 transition-colors group-hover:text-white" />
                </span>
                <span className="mt-5 block text-[3.25rem] font-light leading-none tabular-nums">
                  {formatValue(ng[1], ind.format)}
                  <span className="ml-0.5 text-[0.5em]">{suffix(ind.format)}</span>
                </span>
                <span className="mt-2 block text-[0.875rem] text-white/75">Nigeria, {ng[0]}</span>
                {wd && (
                  <span className="mt-1 block text-[0.875rem] text-white/75">
                    World: <span className="font-semibold text-white">{formatValue(wd[1], ind.format)}{suffix(ind.format)}</span>
                  </span>
                )}
                <span className="mt-auto block pt-6">
                  <Spark ng={ind.series.NGA!} wd={ind.series.WLD} />
                  <span className="mt-2 flex items-center gap-4 text-[0.75rem] text-white/60">
                    <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-white" />Nigeria</span>
                    {wd && <span className="flex items-center gap-1.5"><span className="h-0 w-4 border-t border-dashed border-white/70" />World</span>}
                    <span className="ml-auto font-semibold text-white/80 group-hover:text-white">View trend</span>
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
          className="fixed left-1/2 top-1/2 z-[90] max-h-[92svh] w-[min(46rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto bg-white shadow-[0_24px_60px_-20px_rgb(0_0_0_/_0.45)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98]"
          aria-describedby={cur ? `desc-${cur.id}` : undefined}
        >
          {cur && (
            <>
              <div className="flex items-start justify-between gap-6 border-b border-line px-6 py-5 sm:px-8">
                <div>
                  <p className="kicker text-stone">Food security in numbers</p>
                  <Dialog.Title className="mt-1 text-[1.5rem] font-light leading-tight text-ink">{cur.title}</Dialog.Title>
                </div>
                <Dialog.Close className="grid size-10 shrink-0 place-items-center rounded-[3px] border border-line text-ink hover:bg-mist" aria-label="Close">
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
                  className="mt-5 inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-pine hover:underline"
                >
                  All seven measures on the data page <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
