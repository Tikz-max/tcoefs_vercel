"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronRight, X } from "lucide-react";
import { IndicatorPanel } from "@/components/data/indicator-panel";
import { formatValue, latest, suffix, type Indicator, type Point } from "@/lib/data/food-format";

/** A small grey trend line with the latest point marked, as on the World Bank's country pages. */
function Spark({ pts }: { pts: Point[] }) {
  const W = 120;
  const H = 32;
  const xs = pts.map((p) => p[0]);
  const vs = pts.map((p) => p[1]);
  const [x0, x1, lo, hi] = [Math.min(...xs), Math.max(...xs), Math.min(...vs), Math.max(...vs)];
  const sx = (v: number) => 2 + ((v - x0) / Math.max(1, x1 - x0)) * (W - 6);
  const sy = (v: number) => H - 3 - ((v - lo) / (hi - lo || 1)) * (H - 6);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`).join("");
  const end = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true" className="block">
      <path d={d} fill="none" stroke="#8b949c" strokeWidth={1.5} strokeLinejoin="round" />
      <circle cx={sx(end[0])} cy={sy(end[1])} r={2.5} fill="#1a5fa8" />
    </svg>
  );
}

function Value({ pt, ind, strong }: { pt?: Point; ind: Indicator; strong?: boolean }) {
  if (!pt) return <span className="text-[#6b737b]">–</span>;
  return (
    <span className="tabular-nums">
      <span className={strong ? "font-semibold text-ink" : "text-[#374047]"}>
        {formatValue(pt[1], ind.format)}
        {suffix(ind.format)}
      </span>
      <span className="ml-1 text-[0.75rem] text-[#6b737b]">({pt[0]})</span>
    </span>
  );
}

/**
 * Indicators as rows, after the World Bank's country pages: the indicator's
 * official name, its trend since 2000, and the most recent value for Nigeria,
 * Sub-Saharan Africa and the world. A row opens the indicator in full.
 */
export function IndicatorTable({ indicators, ids, caption }: { indicators: Indicator[]; ids?: string[]; caption: string }) {
  const items = (ids ? ids.map((id) => indicators.find((i) => i.id === id)) : indicators).filter(
    (i): i is Indicator => !!i && !!latest(i.series.NGA),
  );
  const [open, setOpen] = useState<string | null>(null);
  const cur = items.find((i) => i.id === open);
  const first = items.flatMap((i) => i.series.NGA!.map((p) => p[0]));
  const from = first.length ? Math.min(...first) : 2000;

  return (
    <Dialog.Root open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
      <div className="overflow-hidden rounded-[14px] border border-[#dfe3e0] bg-white">
        <table className="block w-full border-collapse text-left md:table">
          <caption className="sr-only">{caption}</caption>
          <thead className="hidden border-b border-[#e1e4e7] bg-[#f6f7f6] text-[0.75rem] font-semibold uppercase tracking-[0.04em] text-[#5c656d] md:table-header-group">
            <tr>
              <th scope="col" className="px-6 py-3">Indicator</th>
              <th scope="col" className="px-4 py-3">Trend, {from} to latest</th>
              <th scope="col" className="px-4 py-3 text-right">Nigeria</th>
              <th scope="col" className="hidden px-4 py-3 text-right lg:table-cell">Sub-Saharan Africa</th>
              <th scope="col" className="px-6 py-3 text-right">World</th>
            </tr>
          </thead>
          <tbody className="block md:table-row-group">
            {items.map((ind) => {
              const ng = latest(ind.series.NGA);
              return (
                <tr
                  key={ind.id}
                  onClick={() => setOpen(ind.id)}
                  className="group block cursor-pointer border-t border-[#eceef0] align-middle md:table-row transition-colors first:border-t-0 hover:bg-[#f6f8fb] md:first:border-t-0"
                >
                  <th scope="row" className="block px-5 pt-4 font-normal md:table-cell md:px-6 md:py-4">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpen(ind.id);
                      }}
                      className="text-left text-[0.9375rem] font-semibold leading-snug text-[#1a5fa8] underline-offset-2 group-hover:underline focus-visible:underline"
                    >
                      {ind.name}
                    </button>
                    <span className="mt-0.5 block text-[0.75rem] text-[#6b737b]">{ind.source}</span>
                  </th>
                  <td className="hidden px-4 py-4 md:table-cell">
                    <Spark pts={ind.series.NGA!} />
                  </td>
                  <td className="block px-5 pb-4 pt-2 md:table-cell md:px-4 md:py-4 md:text-right">
                    <span className="flex items-end justify-between gap-4 md:block">
                      <span className="text-[0.9375rem]">
                        <span className="mr-2 text-[0.75rem] text-[#6b737b] md:hidden">Nigeria</span>
                        <Value pt={ng} ind={ind} strong />
                      </span>
                      <span className="md:hidden">
                        <Spark pts={ind.series.NGA!} />
                      </span>
                    </span>
                    <span className="mt-1 block text-[0.8125rem] md:hidden">
                      <span className="mr-2 text-[0.75rem] text-[#6b737b]">World</span>
                      <Value pt={latest(ind.series.WLD)} ind={ind} />
                    </span>
                  </td>
                  <td className="hidden px-4 py-4 text-right text-[0.875rem] lg:table-cell">
                    <Value pt={latest(ind.series.SSF)} ind={ind} />
                  </td>
                  <td className="hidden px-6 py-4 text-right text-[0.875rem] md:table-cell">
                    <span className="inline-flex items-center gap-2">
                      <Value pt={latest(ind.series.WLD)} ind={ind} />
                      <ChevronRight aria-hidden="true" className="size-4 text-[#9aa1a8] transition-colors group-hover:text-[#1a5fa8]" />
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-[#0d1512]/50 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-[90] max-h-[92svh] w-[min(52rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[10px] bg-white outline-none shadow-[0_24px_60px_-20px_rgb(0_0_0_/_0.4)] data-[state=open]:animate-in data-[state=open]:fade-in-0"
          aria-describedby={undefined}
          tabIndex={-1}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            (e.currentTarget as HTMLElement).focus();
          }}
        >
          {cur && (
            <>
              <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#e1e4e7] bg-white px-5 py-3 sm:px-7">
                <p className="text-[0.8125rem] text-[#5c656d]">Food security data · Nigeria</p>
                <Dialog.Close className="grid size-9 place-items-center rounded-[6px] text-ink hover:bg-[#f1f3f4]" aria-label="Close">
                  <X className="size-5" />
                </Dialog.Close>
              </div>
              <div className="px-5 pb-6 pt-5 sm:px-7 sm:pb-7">
                <Dialog.Title className="sr-only">{cur.name}</Dialog.Title>
                <IndicatorPanel ind={cur} heading="h2" />
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
