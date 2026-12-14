"use client";

import { useEffect, useMemo, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, Info, Link2, X } from "lucide-react";
import { DataTable, Swatch, TimeChart, YearRange, makeFmt, type Series } from "@/components/data/charts";
import { WorldMap } from "@/components/data/world-map";
import { AREAS, anchor, clip, latest, longDate, wbDownload, wbUrl, type Indicator } from "@/lib/data/food-format";

export function seriesOf(ind: Indicator): Series[] {
  return AREAS.filter((a) => ind.series[a.key]?.length).map((a) => ({ ...a, points: ind.series[a.key]! }));
}

function save(name: string, type: string, body: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const credit = (ind: Indicator) => `${ind.name}. Source: ${ind.sourceOrg}, via World Bank World Development Indicators. License: CC BY-4.0.`;

function downloadCsv(ind: Indicator, series: Series[]) {
  const years = [...new Set(series.flatMap((s) => s.points.map((p) => p[0])))].sort((a, b) => a - b);
  const head = ["Year", ...series.map((s) => s.name)].join(",");
  const rows = years.map((yr) => [yr, ...series.map((s) => s.points.find((p) => p[0] === yr)?.[1] ?? "")].join(","));
  save(`${ind.id}_Nigeria_SSA_World.csv`, "text/csv;charset=utf-8", [`"${credit(ind)}"`, head, ...rows].join("\n"));
}

function downloadXml(ind: Indicator, series: Series[]) {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const recs = series.flatMap((s) => s.points.map(([yr, v]) => `  <record country="${esc(s.name)}" code="${s.key}" year="${yr}" value="${v}" />`));
  save(
    `${ind.id}_Nigeria_SSA_World.xml`,
    "application/xml",
    `<?xml version="1.0" encoding="UTF-8"?>\n<data indicator="${ind.id}" name="${esc(ind.name)}" source="${esc(ind.sourceOrg)}, via World Bank World Development Indicators" license="CC BY-4.0">\n${recs.join("\n")}\n</data>\n`,
  );
}

type View = "line" | "bar" | "map" | "table";

export const panelButton =
  "inline-flex h-8 items-center gap-1.5 rounded-[3px] bg-[#eef1f4] px-3 text-[0.8125rem] font-semibold text-[#2b3238] transition-colors hover:bg-[#e1e6eb] active:bg-[#d5dbe1]";

/**
 * One indicator laid out like an indicator page on data.worldbank.org: the
 * official name, the most recent values, Line / Bar / Map / Table views with a
 * year range, comparison areas to switch on and off, and the source, licence,
 * details and downloads.
 */
export function IndicatorPanel({ ind, heading = "h3" }: { ind: Indicator; heading?: "h2" | "h3" }) {
  const all = useMemo(() => seriesOf(ind), [ind]);
  const years = all.flatMap((s) => s.points.map((p) => p[0]));
  const minY = Math.min(...years);
  const maxY = Math.max(...years);
  const startY = Math.max(minY, maxY - 24);

  const [view, setView] = useState<View>("line");
  const [shown, setShown] = useState<Record<string, boolean>>({ SSF: true, WLD: true });
  const [labels, setLabels] = useState(true);
  const [range, setRange] = useState<[number, number]>([startY, maxY]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setRange([startY, maxY]);
  }, [ind.id, startY, maxY]);

  const series = all
    .filter((s) => s.key === "NGA" || shown[s.key])
    .map((s) => ({ ...s, points: clip(s.points, range[0], range[1]) }))
    .filter((s) => s.points.length);
  const fmt = makeFmt(ind.format);
  const H = heading;

  const share = async () => {
    const url = `${window.location.origin}/data#${anchor(ind.id)}`;
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) await navigator.share({ title: ind.name, url });
      else await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* dismissed */
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <H className="text-[1.25rem] font-semibold leading-snug text-ink sm:text-[1.5rem]">{ind.name}</H>
          <p className="mt-1 text-[0.8125rem] text-[#5c656d]">{ind.sourceOrg.replace(/ \(.*$/, "").replace(/,.*$/, "")} · World Development Indicators</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={share} className={panelButton}>
            {copied ? <Check aria-hidden="true" className="size-3.5" /> : <Link2 aria-hidden="true" className="size-3.5" />}
            <span aria-live="polite">{copied ? "Link copied" : "Share"}</span>
          </button>
          <Details ind={ind} />
        </div>
      </div>

      {/* Most recent value */}
      <dl className={`mt-5 grid divide-x divide-[#e1e4e7] border-y border-[#e1e4e7] ${all.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
        {all.map((s) => {
          const pt = latest(s.points);
          return (
            <div key={s.key} className="flex min-w-0 flex-col justify-between px-3 py-3 first:pl-0 sm:px-5 sm:py-4">
              <dt className="flex items-start gap-1.5 text-[0.75rem] leading-tight text-[#4b535a] sm:items-center sm:text-[0.8125rem]">
                <span className="mt-[3px] sm:mt-0"><Swatch s={s} w={12} /></span>
                <span>{s.name}</span>
              </dt>
              <dd className="mt-1 text-[1.125rem] font-semibold leading-tight text-ink tabular-nums sm:text-[1.75rem]">
                {pt ? fmt(pt[1]) : "–"}
                {pt && <span className="block text-[0.75rem] font-normal text-[#6b737b] sm:ml-1.5 sm:inline sm:text-[0.8125rem]">({pt[0]})</span>}
              </dd>
            </div>
          );
        })}
      </dl>

      {/* Views */}
      <div className="mt-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-[#e1e4e7]">
        <div role="tablist" aria-label="View" className="flex gap-5">
          {(["line", "bar", "map", "table"] as const).map((v) => (
            <button
              key={v}
              role="tab"
              type="button"
              aria-selected={view === v}
              onClick={() => setView(v)}
              className={`-mb-px border-b-[3px] pb-2 text-[0.875rem] font-semibold capitalize transition-colors ${view === v ? "border-[#1a5fa8] text-[#1a5fa8]" : "border-transparent text-[#5c656d] hover:text-ink"}`}
            >
              {v}
            </button>
          ))}
        </div>
        {view !== "map" && all.length > 1 && (
          <fieldset className="flex flex-wrap items-center gap-x-4 gap-y-1 pb-2 text-[0.8125rem] text-[#3b434a]">
            <legend className="float-left mr-1 font-semibold text-[#5c656d]">Also show</legend>
            {all
              .filter((s) => s.key !== "NGA")
              .map((s) => (
                <label key={s.key} className="flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={!!shown[s.key]}
                    onChange={(e) => setShown((o) => ({ ...o, [s.key]: e.target.checked }))}
                    className="size-3.5 accent-[#1a5fa8]"
                  />
                  {s.name}
                </label>
              ))}
          </fieldset>
        )}
      </div>

      <div className="mt-4">
        {view === "map" ? (
          <WorldMap ind={ind} />
        ) : (
          <>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem] text-[#3b434a]" aria-label="Legend">
                {series.map((s) => (
                  <li key={s.key} className="flex items-center gap-2">
                    {view === "bar" ? <span aria-hidden="true" className="size-2.5 rounded-[1px]" style={{ background: s.color }} /> : <Swatch s={s} />}
                    {s.name}
                  </li>
                ))}
              </ul>
              {view === "line" && (
                <label className="flex cursor-pointer items-center gap-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-[#5c656d]">
                  <input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} className="size-3.5 accent-[#1a5fa8]" />
                  Label
                </label>
              )}
            </div>
            {view === "table" ? (
              <DataTable series={series} format={ind.format} caption={`${ind.name}, ${range[0]} to ${range[1]}`} />
            ) : (
              <TimeChart series={series} format={ind.format} kind={view} labels={labels} title={ind.name} unit={ind.unit} zeroBased={ind.format !== "index"} />
            )}
            <div className="mt-4 border-t border-[#eceef0] pt-3">
              <YearRange min={minY} max={maxY} value={range} onChange={setRange} />
            </div>
          </>
        )}
      </div>

      <div className="mt-5 flex flex-col gap-4 border-t border-[#e1e4e7] pt-4 text-[0.8125rem] leading-relaxed text-[#4b535a] sm:flex-row sm:items-start sm:justify-between sm:gap-8">
        <p className="max-w-[44rem]">
          <span className="font-semibold text-ink">Source:</span> {ind.sourceOrg}, via World Bank{" "}
          <a href={wbUrl(ind.id)} target="_blank" rel="noopener noreferrer" className="text-[#1a5fa8] underline decoration-[#1a5fa8]/40 underline-offset-2 hover:decoration-[#1a5fa8]">
            World Development Indicators
          </a>
          . <span className="font-semibold text-ink">License:</span>{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="text-[#1a5fa8] underline decoration-[#1a5fa8]/40 underline-offset-2 hover:decoration-[#1a5fa8]">
            CC BY-4.0
          </a>
          {ind.updated ? `. Last updated ${longDate(ind.updated)}.` : "."}
        </p>
        <div className="shrink-0">
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-[#6b737b]">Download</p>
          <div className="mt-1 flex gap-4 font-semibold">
            <button type="button" onClick={() => downloadCsv(ind, all)} className="text-[#1a5fa8] hover:underline">CSV</button>
            <button type="button" onClick={() => downloadXml(ind, all)} className="text-[#1a5fa8] hover:underline">XML</button>
            <a href={wbDownload(ind.id, "excel")} className="text-[#1a5fa8] hover:underline" title="Nigeria, full series, from the World Bank">
              EXCEL
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/** The World Bank's metadata for the indicator, in a dialog. */
export function Details({ ind, className = panelButton, children }: { ind: Indicator; className?: string; children?: React.ReactNode }) {
  const m = ind.meta;
  const rows: [string, React.ReactNode][] = [
    ["ID", <code key="id">{ind.id}</code>],
    ["Source", ind.sourceOrg],
    [
      "License",
      <a key="l" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="text-[#1a5fa8] hover:underline">
        CC BY-4.0
      </a>,
    ],
    ["Aggregation method", m.aggregation],
    ["Periodicity", m.periodicity],
    ["Development relevance", m.relevance],
    ["Limitations and exceptions", m.limitations],
  ];
  return (
    <Dialog.Root>
      <Dialog.Trigger className={className} aria-label={children ? `Details: ${ind.name}` : undefined}>
        {children ?? (
          <>
            <Info aria-hidden="true" className="size-3.5" />
            Details
          </>
        )}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[100] bg-[#0d1512]/55" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[101] max-h-[min(44rem,calc(100dvh-2rem))] w-[min(42rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[6px] bg-white p-6 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)] focus:outline-none sm:p-8">
          <div className="flex items-start justify-between gap-6">
            <Dialog.Title className="text-[1.25rem] font-semibold leading-snug text-ink">{ind.name}</Dialog.Title>
            <Dialog.Close className="-mr-2 -mt-1 grid size-9 shrink-0 place-items-center rounded-full text-[#4b535a] hover:bg-[#eef1f4]" aria-label="Close details">
              <X aria-hidden="true" className="size-4" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-3 text-[0.9375rem] leading-relaxed text-[#3b434a]">{m.definition || ind.what}</Dialog.Description>
          <dl className="mt-6 divide-y divide-[#e6e9ec] border-y border-[#e6e9ec] text-[0.875rem]">
            {rows
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="grid gap-1 py-3 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-4">
                  <dt className="font-semibold text-ink">{k}</dt>
                  <dd className="leading-relaxed text-[#3b434a]">{v}</dd>
                </div>
              ))}
          </dl>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
