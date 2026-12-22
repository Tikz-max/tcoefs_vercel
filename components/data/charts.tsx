"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { Format, Point } from "@/lib/data/food-format";

/**
 * Charts in the manner of the World Bank's data site: recessive dashed grid,
 * small grey axis text, 2px lines with point markers, a dark tooltip and
 * value tags at the line ends.
 */

export type Series = { key: string; name: string; color: string; ink: string; dash?: string; points: Point[] };

/** The data pages' filter button. */
export const pill = (on: boolean) =>
  `inline-flex min-h-10 shrink-0 items-center rounded-[3px] px-3.5 text-[0.8125rem] font-semibold transition-colors ${
    on ? "bg-[#1a5fa8] text-white" : "bg-white text-[#2b3238] ring-1 ring-inset ring-[#cfd5da] hover:bg-[#eef1f4]"
  }`;

const GRID = "#dfe3e6";
const AXIS = "#6b737b";
const BASE = "#aeb5bb";

export function niceStep(range: number, ticks = 4) {
  const raw = range / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw || 1));
  const n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
}

export function makeFmt(format: Format) {
  return (v: number) =>
    format === "kg"
      ? Math.round(v).toLocaleString("en-GB")
      : `${v.toLocaleString("en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}${format === "pct" ? "%" : ""}`;
}

export function tickFmt(format: Format) {
  return (v: number) =>
    format === "kg"
      ? v >= 1000
        ? `${(v / 1000).toLocaleString("en-GB")}K`
        : `${v}`
      : `${v.toLocaleString("en-GB")}${format === "pct" ? "%" : ""}`;
}

export function yearsOf(series: Series[]) {
  return [...new Set(series.flatMap((s) => s.points.map((p) => p[0])))].sort((a, b) => a - b);
}

function useWidth<T extends HTMLElement>(fallback: number) {
  const ref = useRef<T>(null);
  const [w, setW] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(200, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/** A short line sample in a series' colour, dashed where the series is. */
export function Swatch({ s, w = 16 }: { s: Pick<Series, "color" | "dash">; w?: number }) {
  return (
    <svg aria-hidden="true" width={w} height="8" className="shrink-0">
      <line x1="1" x2={w - 1} y1="4" y2="4" stroke={s.color} strokeWidth="2.5" strokeLinecap="round" strokeDasharray={s.dash ? "4 3" : undefined} />
    </svg>
  );
}

/** Dark tooltip, as on data.worldbank.org */
function Tip({ x, w, year, rows, fmt }: { x: number; w: number; year: number; rows: { s: Series; v?: number }[]; fmt: (v: number) => string }) {
  return (
    <div
      role="status"
      className="pointer-events-none absolute top-1 z-10 min-w-[11.5rem] rounded-[3px] bg-[#23282c] px-3 py-2.5 text-[0.8125rem] text-white shadow-[0_6px_18px_-8px_rgba(0,0,0,0.5)]"
      style={x > w / 2 ? { right: w - x + 12 } : { left: x + 12 }}
    >
      <p className="text-[0.75rem] font-semibold text-[#b9c1c8] tabular-nums">{year}</p>
      {rows.map(({ s, v }) => (
        <p key={s.key} className="mt-1 flex items-center justify-between gap-5">
          <span className="flex items-center gap-2 text-[#dfe4e8]">
            <span aria-hidden="true" className="size-2 rounded-full" style={{ background: s.color === "#7a838c" ? "#aab2b9" : s.color }} />
            {s.name}
          </span>
          <span className="font-semibold tabular-nums">{v == null ? "No data" : fmt(v)}</span>
        </p>
      ))}
    </div>
  );
}

/**
 * Line or bar chart over time. Bars always start at zero; lines start at zero
 * unless `zeroBased` is false (index numbers).
 */
export function TimeChart({
  series,
  format,
  kind,
  labels,
  title,
  unit,
  zeroBased = true,
  height = 300,
}: {
  series: Series[];
  format: Format;
  kind: "line" | "bar";
  labels: boolean;
  title: string;
  unit: string;
  zeroBased?: boolean;
  height?: number;
}) {
  const [wrap, w] = useWidth<HTMLDivElement>(640);
  const [hover, setHover] = useState<number | null>(null);
  const fmt = makeFmt(format);
  const tfmt = tickFmt(format);
  const H = height;
  const M = { top: 14, right: kind === "line" && labels ? 64 : 12, bottom: 30, left: 44 };
  const years = useMemo(() => yearsOf(series), [series]);

  const { x, band, y, ticks } = useMemo(() => {
    const vals = series.flatMap((s) => s.points.map((p) => p[1]));
    const max = vals.length ? Math.max(...vals) : 1;
    const min = vals.length ? Math.min(...vals) : 0;
    const zero = kind === "bar" || zeroBased;
    const step = niceStep((zero ? max : max - min) || 1);
    const lo = zero ? Math.min(0, Math.floor(min / step) * step) : Math.floor(min / step) * step;
    const hi = Math.max(lo + step, Math.ceil(max / step) * step);
    const innerW = w - M.left - M.right;
    const innerH = H - M.top - M.bottom;
    const x0 = years[0] ?? 0;
    const x1 = years[years.length - 1] ?? 1;
    const n = Math.max(1, x1 - x0 + 1);
    const bw = innerW / n;
    return {
      x: (yr: number) =>
        kind === "bar" ? M.left + (yr - x0 + 0.5) * bw : M.left + ((yr - x0) / Math.max(1, x1 - x0)) * innerW,
      band: bw,
      y: (v: number) => M.top + innerH - ((v - lo) / (hi - lo)) * innerH,
      ticks: Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step),
    };
  }, [series, years, w, H, kind, zeroBased, M.left, M.right, M.top, M.bottom]);

  const xTicks = useMemo(() => {
    if (years.length <= 2) return years;
    const span = years[years.length - 1] - years[0];
    const room = (w - M.left - M.right) / 44;
    const every = [1, 2, 5, 10, 20].find((e) => span / e <= room) ?? 20;
    const t = years.filter((yr) => yr % every === 0);
    return t.length >= 2 ? t : [years[0], years[years.length - 1]];
  }, [years, w, M.left, M.right]);

  // Value tags at the line ends, nudged apart when they would overlap.
  const tags = useMemo(() => {
    if (kind !== "line" || !labels) return [];
    const placed: number[] = [];
    return series
      .map((s) => ({ s, last: s.points[s.points.length - 1] }))
      .filter((e) => e.last)
      .map((e) => {
        let ly = y(e.last[1]);
        for (let i = 0; i < 5 && placed.some((p) => Math.abs(p - ly) < 20); i++) {
          const near = placed.find((p) => Math.abs(p - ly) < 20)!;
          ly = ly >= near ? near + 20 : near - 20;
        }
        placed.push(ly);
        return { ...e, ly };
      });
  }, [series, y, kind, labels]);

  const nearest = (px: number) => years.reduce((b, yr) => (Math.abs(x(yr) - px) < Math.abs(x(b) - px) ? yr : b), years[0]);
  const base = H - M.bottom;
  const origin = Math.min(base, y(Math.max(0, ticks[0])));
  const hx = hover != null ? x(hover) : 0;
  const markers = years.length <= 36;
  const gap = Math.min(2, band * 0.08);
  const groupW = Math.max(1, band * 0.78);
  const barW = Math.max(1, (groupW - gap * (series.length - 1)) / Math.max(1, series.length));

  if (!years.length) return <p className="py-16 text-center text-[0.875rem] text-[#6b737b]">No data for these years.</p>;

  return (
    <div ref={wrap} className="relative select-none">
      <svg
        width={w}
        height={H}
        role="img"
        aria-label={`${kind === "bar" ? "Bar" : "Line"} chart: ${title}, ${unit}, ${years[0]} to ${years[years.length - 1]}. Use the arrow keys to read each year.`}
        tabIndex={0}
        className="block touch-pan-y overflow-visible outline-none focus-visible:ring-2 focus-visible:ring-[#1a5fa8]/40"
        onPointerMove={(e) => setHover(nearest(e.clientX - e.currentTarget.getBoundingClientRect().left))}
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
            {i > 0 && <line x1={M.left} x2={w - M.right} y1={y(t)} y2={y(t)} stroke={GRID} strokeDasharray="3 3" />}
            <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fill={AXIS} className="tabular-nums">
              {tfmt(t)}
            </text>
          </g>
        ))}
        {xTicks.map((yr) => (
          <text key={yr} x={x(yr)} y={H - 9} textAnchor="middle" fontSize={11} fill={AXIS} className="tabular-nums">
            {yr}
          </text>
        ))}

        {hover != null && kind === "bar" && (
          <rect x={hx - band / 2} y={M.top} width={band} height={base - M.top} fill="#eef1f4" />
        )}

        {kind === "bar"
          ? series.map((s, si) =>
              s.points.map(([yr, v]) => {
                const top = Math.min(origin, y(v));
                const bx = x(yr) - groupW / 2 + si * (barW + gap);
                return (
                  <rect
                    key={`${s.key}${yr}`}
                    x={bx}
                    y={top}
                    width={barW}
                    height={Math.max(0, Math.abs(origin - y(v)))}
                    fill={s.color}
                    opacity={hover == null || hover === yr ? 1 : 0.55}
                  />
                );
              }),
            )
          : [...series].reverse().map((s) => (
              <g key={s.key}>
                <path
                  d={s.points.map((p, i) => `${i ? "L" : "M"}${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join("")}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={2}
                  strokeDasharray={s.dash}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {markers &&
                  s.points.map((p) => <circle key={p[0]} cx={x(p[0])} cy={y(p[1])} r={2.25} fill={s.color} />)}
              </g>
            ))}

        <line x1={M.left} x2={w - M.right} y1={origin} y2={origin} stroke={BASE} />

        {tags.map(({ s, last, ly }) => {
          const text = fmt(last[1]);
          const tw = text.length * 6.6 + 12;
          const tx = x(last[0]) + 8;
          return (
            <g key={s.key}>
              <circle cx={x(last[0])} cy={y(last[1])} r={3.5} fill="#fff" stroke={s.color} strokeWidth={2} />
              <rect x={tx} y={ly - 9} width={tw} height={18} rx={2} fill={s.ink} />
              <text x={tx + tw / 2} y={ly} dy="0.34em" textAnchor="middle" fontSize={11} fontWeight={600} fill="#fff" className="tabular-nums">
                {text}
              </text>
            </g>
          );
        })}

        {hover != null && kind === "line" && (
          <g pointerEvents="none">
            <line x1={hx} x2={hx} y1={M.top} y2={base} stroke="#8d959c" strokeDasharray="2 2" />
            {series.map((s) => {
              const p = s.points.find((q) => q[0] === hover);
              return p ? <circle key={s.key} cx={hx} cy={y(p[1])} r={4.5} fill="#fff" stroke={s.color} strokeWidth={2.25} /> : null;
            })}
          </g>
        )}
      </svg>
      {hover != null && (
        <Tip x={hx} w={w} year={hover} fmt={fmt} rows={series.map((s) => ({ s, v: s.points.find((p) => p[0] === hover)?.[1] }))} />
      )}
    </div>
  );
}

/**
 * Trend cell for the country table: a dotted line with the lowest and highest
 * value on the left, the first and last year beneath, and a tooltip.
 */
export function Trend({ points, format, color = "#1a5fa8", label }: { points: Point[]; format: Format; color?: string; label: string }) {
  const [wrap, w] = useWidth<HTMLDivElement>(200);
  const [hover, setHover] = useState<number | null>(null);
  const fmt = makeFmt(format);
  const H = 64;
  const M = { top: 6, right: 6, bottom: 16, left: 40 };
  if (points.length < 2) return null;
  const vals = points.map((p) => p[1]);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const x0 = points[0][0];
  const x1 = points[points.length - 1][0];
  const x = (yr: number) => M.left + ((yr - x0) / Math.max(1, x1 - x0)) * (w - M.left - M.right);
  const y = (v: number) => M.top + (H - M.top - M.bottom) * (1 - (v - min) / (max - min || 1));
  const short = (v: number) => (format === "kg" ? (v >= 1000 ? `${(v / 1000).toFixed(1)}K` : `${Math.round(v)}`) : `${Math.round(v * 10) / 10}`);
  const hp = hover != null ? points[hover] : null;

  return (
    <div ref={wrap} className="relative w-full">
      <svg
        width={w}
        height={H}
        role="img"
        aria-label={`${label}: from ${fmt(points[0][1])} in ${x0} to ${fmt(points[points.length - 1][1])} in ${x1}; lowest ${fmt(min)}, highest ${fmt(max)}.`}
        className="block touch-pan-y overflow-visible"
        onPointerMove={(e) => {
          const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
          let best = 0;
          points.forEach((p, i) => {
            if (Math.abs(x(p[0]) - px) < Math.abs(x(points[best][0]) - px)) best = i;
          });
          setHover(best);
        }}
        onPointerLeave={() => setHover(null)}
      >
        <line x1={M.left} x2={w - M.right} y1={y(max)} y2={y(max)} stroke={GRID} strokeDasharray="2 3" />
        <line x1={M.left} x2={w - M.right} y1={y(min)} y2={y(min)} stroke={GRID} strokeDasharray="2 3" />
        <text x={M.left - 6} y={y(max)} dy="0.32em" textAnchor="end" fontSize={10} fill={AXIS} className="tabular-nums">{short(max)}</text>
        <text x={M.left - 6} y={y(min)} dy="0.32em" textAnchor="end" fontSize={10} fill={AXIS} className="tabular-nums">{short(min)}</text>
        <text x={M.left} y={H - 3} fontSize={10} fill={AXIS} className="tabular-nums">{x0}</text>
        <text x={w - M.right} y={H - 3} textAnchor="end" fontSize={10} fill={AXIS} className="tabular-nums">{x1}</text>
        <path
          d={points.map((p, i) => `${i ? "L" : "M"}${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join("")}
          fill="none"
          stroke={color}
          strokeWidth={2.25}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="0.1 3.6"
        />
        <circle cx={x(x1)} cy={y(points[points.length - 1][1])} r={3} fill={color} />
        {hp && <circle cx={x(hp[0])} cy={y(hp[1])} r={4} fill="#fff" stroke={color} strokeWidth={2} />}
      </svg>
      {hp && (
        <div
          className="pointer-events-none absolute bottom-[calc(100%+4px)] z-10 whitespace-nowrap rounded-[3px] bg-[#23282c] px-2.5 py-1.5 text-[0.75rem] text-white"
          style={{ left: Math.min(Math.max(0, x(hp[0]) - 50), w - 100) }}
        >
          <span className="text-[#b9c1c8] tabular-nums">{hp[0]}</span> <span className="font-semibold tabular-nums">{fmt(hp[1])}</span>
        </div>
      )}
    </div>
  );
}

/** Tiny unlabelled trend line for indicator lists. */
export function Spark({ points, color = "#1a5fa8", w = 72, h = 24 }: { points: Point[]; color?: string; w?: number; h?: number }) {
  if (points.length < 2) return null;
  const vals = points.map((p) => p[1]);
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const x0 = points[0][0];
  const x1 = points[points.length - 1][0];
  const X = (yr: number) => 2 + ((yr - x0) / Math.max(1, x1 - x0)) * (w - 4);
  const Y = (v: number) => 2 + (h - 4) * (1 - (v - lo) / (hi - lo || 1));
  return (
    <svg aria-hidden="true" width={w} height={h} className="block shrink-0 overflow-visible">
      <path d={points.map((p, i) => `${i ? "L" : "M"}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join("")} fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
      <circle cx={X(x1)} cy={Y(points[points.length - 1][1])} r={2} fill={color} />
    </svg>
  );
}

/** Two-handle year range, like the slider under charts on data.worldbank.org. */
export function YearRange({ min, max, value, onChange }: { min: number; max: number; value: [number, number]; onChange: (v: [number, number]) => void }) {
  const id = useId();
  const [a, b] = value;
  const pct = (v: number) => ((v - min) / Math.max(1, max - min)) * 100;
  if (max - min < 2) return null;
  return (
    <div className="flex items-center gap-4">
      <span className="w-10 text-right text-[0.8125rem] font-semibold text-ink tabular-nums">{a}</span>
      <div className="yr-range relative h-6 flex-1">
        <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded bg-[#dfe3e6]" />
        <div className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded bg-[#1a5fa8]" style={{ left: `${pct(a)}%`, right: `${100 - pct(b)}%` }} />
        <label htmlFor={`${id}a`} className="sr-only">From year</label>
        <input
          id={`${id}a`}
          type="range"
          min={min}
          max={max}
          step={1}
          value={a}
          onChange={(e) => onChange([Math.min(Number(e.target.value), b - 1), b])}
        />
        <label htmlFor={`${id}b`} className="sr-only">To year</label>
        <input
          id={`${id}b`}
          type="range"
          min={min}
          max={max}
          step={1}
          value={b}
          onChange={(e) => onChange([a, Math.max(Number(e.target.value), a + 1)])}
        />
      </div>
      <span className="w-10 text-[0.8125rem] font-semibold text-ink tabular-nums">{b}</span>
    </div>
  );
}

/** The same figures as a table, newest year first. */
export function DataTable({ series, format, caption }: { series: Series[]; format: Format; caption: string }) {
  const fmt = makeFmt(format);
  const years = yearsOf(series).reverse();
  return (
    <div className="max-h-[300px] overflow-auto rounded-[3px] border border-[#e1e4e7]">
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
                return <td key={s.key} className="px-3 py-1.5 text-right text-[#374047]">{p ? fmt(p[1]) : "–"}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
