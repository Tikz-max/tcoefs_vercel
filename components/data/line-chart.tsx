"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export type Series = { key: string; name: string; color: string; ink: string; dash?: string; points: [number, number][] };

const M = { top: 12, right: 60, bottom: 30, left: 46 };
const H = 260;
const GRID = "#e6e8ea";
const AXIS = "#6b737b";

function niceStep(range: number, ticks = 4) {
  const raw = range / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
}

export function makeFmt(format: "pct" | "index" | "kg") {
  return (v: number) =>
    format === "kg"
      ? Math.round(v).toLocaleString("en-GB")
      : `${v.toLocaleString("en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}${format === "pct" ? "%" : ""}`;
}

export function yearsOf(series: Series[]) {
  return [...new Set(series.flatMap((s) => s.points.map((p) => p[0])))].sort((a, b) => a - b);
}

/** Legend: a short line per series, dashed where the series is dashed. */
export function Legend({ series }: { series: Series[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem] text-[#4b535a]" aria-label="Legend">
      {series.map((s) => (
        <li key={s.key} className="flex items-center gap-2">
          <svg aria-hidden="true" width="18" height="6" className="shrink-0">
            <line x1="0" x2="18" y1="3" y2="3" stroke={s.color} strokeWidth="2" strokeDasharray={s.dash} />
          </svg>
          {s.name}
        </li>
      ))}
    </ul>
  );
}

/**
 * Line chart in the plain style of the World Bank's data site: thin lines,
 * hairline horizontal grid, a baseline, values at the line ends, and a
 * crosshair with a small tooltip on hover or with the arrow keys.
 */
export function LineChart({
  series,
  format,
  unit,
  title,
  zeroBased = true,
}: {
  series: Series[];
  format: "pct" | "index" | "kg";
  unit: string;
  title: string;
  zeroBased?: boolean;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(640);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fmt = makeFmt(format);
  const tickFmt = (v: number) =>
    format === "kg" ? (v >= 1000 ? `${(v / 1000).toLocaleString("en-GB")}K` : `${v}`) : `${v.toLocaleString("en-GB")}${format === "pct" ? "%" : ""}`;

  const { years, x, y, ticks } = useMemo(() => {
    const ys = yearsOf(series);
    const vals = series.flatMap((s) => s.points.map((p) => p[1]));
    const max = Math.max(...vals);
    const min = Math.min(...vals);
    const step = niceStep((zeroBased ? max : max - min) || 1);
    const lo = zeroBased ? 0 : Math.floor(min / step) * step;
    const hi = Math.ceil(max / step) * step;
    const innerW = w - M.left - M.right;
    const innerH = H - M.top - M.bottom;
    const x0 = ys[0];
    const x1 = ys[ys.length - 1];
    return {
      years: ys,
      x: (yr: number) => M.left + ((yr - x0) / Math.max(1, x1 - x0)) * innerW,
      y: (v: number) => M.top + innerH - ((v - lo) / (hi - lo || 1)) * innerH,
      ticks: Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step),
    };
  }, [series, w, zeroBased]);

  const xTicks = useMemo(() => {
    if (years.length <= 2) return years;
    const span = years[years.length - 1] - years[0];
    const every = w < 420 ? (span > 12 ? 5 : 2) : span > 16 ? 5 : span > 8 ? 2 : 1;
    const t = years.filter((yr) => yr % every === 0);
    return t.length >= 2 ? t : [years[0], years[years.length - 1]];
  }, [years, w]);

  // Values at the line ends; a label that would overlap one already placed
  // is nudged clear. The first series (Nigeria) is drawn last, on top.
  const ends = useMemo(() => {
    const placed: number[] = [];
    return series
      .map((s) => ({ s, last: s.points[s.points.length - 1] }))
      .filter((e) => e.last)
      .map((e) => {
        const ty = y(e.last[1]);
        let ly = ty;
        for (let i = 0; i < 4 && placed.some((p) => Math.abs(p - ly) < 14); i++) {
          const near = placed.find((p) => Math.abs(p - ly) < 14)!;
          ly = ly >= near ? near + 14 : near - 14;
        }
        placed.push(ly);
        return { ...e, ty, ly };
      })
      .reverse();
  }, [series, y]);

  const at = (yr: number) => series.map((s) => ({ s, p: s.points.find((p) => p[0] === yr) }));
  const nearest = (px: number) => years.reduce((best, yr) => (Math.abs(x(yr) - px) < Math.abs(x(best) - px) ? yr : best), years[0]);

  const hx = hover != null ? x(hover) : 0;
  const rows = hover != null ? at(hover) : [];
  const base = H - M.bottom;

  return (
    <div ref={wrap} className="relative">
      <svg
        width={w}
        height={H}
        role="img"
        aria-label={`${title}, ${unit}, ${years[0]} to ${years[years.length - 1]}. Use the arrow keys to read each year.`}
        tabIndex={0}
        className="block touch-pan-y overflow-visible outline-none focus-visible:ring-2 focus-visible:ring-[#1a5fa8]/40"
        onPointerMove={(e) => {
          const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          setHover(nearest(e.clientX - r.left));
        }}
        onPointerLeave={() => setHover(null)}
        onBlur={() => setHover(null)}
        onKeyDown={(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          e.preventDefault();
          const i = hover == null ? years.length - 1 : years.indexOf(hover) + (e.key === "ArrowRight" ? 1 : -1);
          setHover(years[Math.min(years.length - 1, Math.max(0, i))]);
        }}
      >
        {ticks.map((t, i) => (
          <g key={t}>
            {i > 0 && <line x1={M.left} x2={w - M.right} y1={y(t)} y2={y(t)} stroke={GRID} strokeWidth={1} />}
            <text x={M.left - 10} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fill={AXIS} className="tabular-nums">
              {tickFmt(t)}
            </text>
          </g>
        ))}
        <line x1={M.left} x2={w - M.right} y1={base} y2={base} stroke="#b9bfc5" strokeWidth={1} />
        {xTicks.map((yr) => (
          <g key={yr}>
            <line x1={x(yr)} x2={x(yr)} y1={base} y2={base + 4} stroke="#b9bfc5" strokeWidth={1} />
            <text x={x(yr)} y={H - 9} textAnchor="middle" fontSize={11} fill={AXIS} className="tabular-nums">
              {yr}
            </text>
          </g>
        ))}
        {[...series].reverse().map((s) => (
          <path
            key={s.key}
            d={s.points.map((p, i) => `${i ? "L" : "M"}${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join("")}
            fill="none"
            stroke={s.color}
            strokeWidth={s.dash ? 1.75 : 2}
            strokeDasharray={s.dash}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}
        {ends.map(({ s, last, ty, ly }) => (
          <g key={s.key}>
            <circle cx={x(last[0])} cy={ty} r={3} fill={s.color} />
            <text x={x(last[0]) + 8} y={ly} dy="0.32em" fontSize={12} fontWeight={600} fill={s.ink} className="tabular-nums">
              {fmt(last[1])}
            </text>
          </g>
        ))}
        {hover != null && (
          <g pointerEvents="none">
            <line x1={hx} x2={hx} y1={M.top} y2={base} stroke="#9aa1a8" strokeWidth={1} />
            {rows.map(({ s, p }) => (p ? <circle key={s.key} cx={hx} cy={y(p[1])} r={3.5} fill="#fff" stroke={s.color} strokeWidth={2} /> : null))}
          </g>
        )}
      </svg>
      {hover != null && (
        <div
          role="status"
          className="pointer-events-none absolute top-0 z-10 min-w-[12rem] rounded-[4px] border border-[#d5d9dd] bg-white px-3 py-2 text-[0.8125rem] shadow-[0_4px_14px_-6px_rgba(0,0,0,0.25)]"
          style={hx > w / 2 ? { right: w - hx + 10 } : { left: hx + 10 }}
        >
          <p className="font-semibold text-ink tabular-nums">{hover}</p>
          {rows.map(({ s, p }) => (
            <p key={s.key} className="mt-1 flex items-center justify-between gap-4">
              <span className="flex items-center gap-2 text-[#4b535a]">
                <svg aria-hidden="true" width="12" height="6">
                  <line x1="0" x2="12" y1="3" y2="3" stroke={s.color} strokeWidth="2" strokeDasharray={s.dash ? "3 2" : undefined} />
                </svg>
                {s.name}
              </span>
              <span className="font-semibold text-ink tabular-nums">{p ? fmt(p[1]) : "No data"}</span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

/** The same figures as a table, newest year first. */
export function DataTable({ series, format, caption }: { series: Series[]; format: "pct" | "index" | "kg"; caption: string }) {
  const fmt = makeFmt(format);
  const years = yearsOf(series).reverse();
  return (
    <div className="max-h-[260px] overflow-auto border-y border-[#e1e4e7]">
      <table className="w-full text-left text-[0.8125rem] tabular-nums">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 bg-[#f4f5f6] text-[#4b535a]">
          <tr>
            <th scope="col" className="px-3 py-2 font-semibold">Year</th>
            {series.map((s) => (
              <th key={s.key} scope="col" className="px-3 py-2 text-right font-semibold">{s.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {years.map((yr) => (
            <tr key={yr} className="border-t border-[#eceef0]">
              <th scope="row" className="px-3 py-1.5 font-medium text-ink">{yr}</th>
              {series.map((s) => {
                const p = s.points.find((q) => q[0] === yr);
                return (
                  <td key={s.key} className="px-3 py-1.5 text-right text-[#374047]">{p ? fmt(p[1]) : "–"}</td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
