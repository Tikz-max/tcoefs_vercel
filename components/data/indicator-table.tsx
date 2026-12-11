"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Info, X } from "lucide-react";
import { Trend, makeFmt } from "@/components/data/charts";
import { Details, IndicatorPanel } from "@/components/data/indicator-panel";
import { clip, latest, type Indicator, type Point } from "@/lib/data/food-format";

const TREND_FROM = 2000;

function Compare({ label, pt, ind }: { label: string; pt?: Point; ind: Indicator }) {
  return (
    <p className="flex items-baseline justify-between gap-3 text-[0.8125rem]">
      <span className="text-[#6b737b]">{label}</span>
      <span className="tabular-nums text-[#2b3238]">
        {pt ? makeFmt(ind.format)(pt[1]) : "–"}
        {pt && <span className="ml-1 text-[0.75rem] text-[#8a9298]">({pt[0]})</span>}
      </span>
    </p>
  );
}

/**
 * Indicators as rows, after the country pages on data.worldbank.org:
 * the indicator, Nigeria's most recent value, and its trend since 2000 with
 * the lowest and highest values marked. A row opens the indicator in full;
 * on the data page `onSelect` shows it in the explorer instead.
 */
export function IndicatorTable({
  indicators,
  ids,
  caption,
  onSelect,
  selected,
}: {
  indicators: Indicator[];
  ids?: string[];
  caption: string;
  onSelect?: (id: string) => void;
  selected?: string;
}) {
  const items = (ids ? ids.map((id) => indicators.find((i) => i.id === id)) : indicators).filter(
    (i): i is Indicator => !!i && !!latest(i.series.NGA),
  );
  const [open, setOpen] = useState<string | null>(null);
  const cur = items.find((i) => i.id === open);
  const pick = (id: string) => (onSelect ? onSelect(id) : setOpen(id));

  return (
    <Dialog.Root open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
      <div className="overflow-hidden rounded-[6px] border border-[#dde1e4] bg-white">
        <table className="block w-full border-collapse text-left md:table md:table-fixed">
          <caption className="sr-only">{caption}</caption>
          <thead className="hidden border-b border-[#dde1e4] text-[0.8125rem] font-semibold text-[#3b434a] md:table-header-group">
            <tr>
              <th scope="col" className="px-6 py-3.5 md:w-[40%] lg:w-[34%]">Indicator</th>
              <th scope="col" className="px-4 py-3.5 md:w-[24%] lg:w-[18%]">Most recent value</th>
              <th scope="col" className="px-4 py-3.5">Trend</th>
              <th scope="col" className="hidden px-6 py-3.5 lg:table-cell lg:w-[24%]">Compared with</th>
            </tr>
          </thead>
          <tbody className="block md:table-row-group">
            {items.map((ind) => {
              const ng = latest(ind.series.NGA)!;
              const fmt = makeFmt(ind.format);
              const on = selected === ind.id;
              return (
                <tr
                  key={ind.id}
                  onClick={() => pick(ind.id)}
                  className={`group block cursor-pointer border-t border-[#eceef0] align-middle transition-colors first:border-t-0 md:table-row ${on ? "bg-[#eef4fb]" : "hover:bg-[#f6f8fa]"}`}
                >
                  <th scope="row" className="block px-5 pt-4 font-normal md:table-cell md:px-6 md:py-5">
                    <span className="flex items-start gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          pick(ind.id);
                        }}
                        aria-current={on || undefined}
                        className="text-left text-[0.9375rem] font-semibold leading-snug text-[#1a5fa8] underline-offset-2 group-hover:underline focus-visible:underline"
                      >
                        {ind.name}
                      </button>
                      <span onClick={(e) => e.stopPropagation()} className="contents">
                        <Details ind={ind} className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[#8a9298] hover:bg-[#e6ebf0] hover:text-[#1a5fa8]">
                          <Info aria-hidden="true" className="size-3.5" />
                        </Details>
                      </span>
                    </span>
                    <span className="mt-1 block text-[0.75rem] text-[#6b737b]">{ind.source}</span>
                  </th>
                  <td className="block px-5 pt-3 md:table-cell md:px-4 md:py-5 md:align-middle">
                    <span className="text-[1.75rem] font-semibold leading-none text-ink tabular-nums">{fmt(ng[1])}</span>
                    <span className="ml-2 text-[0.8125rem] text-[#6b737b] tabular-nums md:ml-0 md:mt-1.5 md:block">({ng[0]})</span>
                  </td>
                  <td className="block px-5 pb-1 pt-4 md:table-cell md:px-4 md:py-4">
                    <Trend points={clip(ind.series.NGA, TREND_FROM, 9999)} format={ind.format} label={`${ind.name}, Nigeria`} />
                  </td>
                  <td className="block space-y-1 px-5 pb-4 pt-2 md:hidden lg:table-cell lg:px-6 lg:py-5">
                    <Compare label="Sub-Saharan Africa" pt={latest(ind.series.SSF)} ind={ind} />
                    <Compare label="World" pt={latest(ind.series.WLD)} ind={ind} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-[#0d1512]/50" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-[90] max-h-[92svh] w-[min(56rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[6px] bg-white outline-none shadow-[0_24px_60px_-20px_rgb(0_0_0_/_0.4)]"
          aria-describedby={undefined}
          tabIndex={-1}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            (e.currentTarget as HTMLElement).focus();
          }}
        >
          {cur && (
            <>
              <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[#e1e4e7] bg-white px-5 py-2.5 sm:px-7">
                <p className="text-[0.8125rem] text-[#5c656d]">Food security data · Nigeria</p>
                <Dialog.Close className="grid size-9 place-items-center rounded-[4px] text-ink hover:bg-[#f1f3f4]" aria-label="Close">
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
