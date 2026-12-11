"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Series = { key: string; name: string; color: string; points: [number, number][] };

const M = { top: 14, right: 56, bottom: 28, left: 44 };
const H = 230;

function niceStep(range: number, ticks = 4) {
  const raw = range / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
}

/**
 * Line chart for a few series over years. 2px lines, end dots with a surface
 * ring, hairline grid, value at each line end, crosshair tooltip on hover and
 * arrow keys, and a data table underneath.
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
  const [w, setW] = useState(560);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fmt = (v: number) =>
    format === "kg"
      ? Math.round(v).toLocaleString("en-GB")
      : `${v.toLocaleString("en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}${format === "pct" ? "%" : ""}`;
  const tickFmt = (v: number) => (format === "kg" ? (v >= 1000 ? `${v / 1000}K` : `${v}`) : `${v}${format === "pct" ? "%" : ""}`);

  const { years, x, y, ticks } = useMemo(() => {
    const ys = [...new Set(series.flatMap((s) => s.points.map((p) => p[0])))].sort((a, b) => a - b);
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
    const every = span > 16 ? 5 : span > 8 ? 2 : 1;
    const t = years.filter((yr) => yr % every === 0);
    return t.length >= 2 ? t : [years[0], years[years.length - 1]];
  }, [years]);

  // End labels: nudge one that would collide with a label already placed,
  // so every line keeps its value. Nigeria (first) is drawn last, on top.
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
        return { ...e, ty, ly, show: true };
      })
      .reverse();
  }, [series, y]);

  const at = (yr: number) => series.map((s) => ({ s, p: s.points.find((p) => p[0] === yr) }));
  const nearest = (px: number) => years.reduce((best, yr) => (Math.abs(x(yr) - px) < Math.abs(x(best) - px) ? yr : best), years[0]);

  const hx = hover != null ? x(hover) : 0;
  const rows = hover != null ? at(hover) : [];

  return (
    <figure className="m-0">
      <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.85rem] text-stone" aria-label="Legend">
        {series.map((s) => (
          <li key={s.key} className="flex items-center gap-2">
            <span aria-hidden="true" className="h-0.5 w-4 rounded-full" style={{ background: s.color }} />
            {s.name}
          </li>
        ))}
      </ul>
      <div ref={wrap} className="relative">
        <svg
          width={w}
          height={H}
          role="img"
          aria-label={`${title}, ${unit}, ${years[0]} to ${years[years.length - 1]}. Use the arrow keys to read each year.`}
          tabIndex={0}
          className="block touch-pan-y overflow-visible rounded-md outline-none focus-visible:ring-2 focus-visible:ring-pine/40"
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
          {ticks.map((t) => (
            <g key={t}>
              <line x1={M.left} x2={w - M.right} y1={y(t)} y2={y(t)} stroke="#e4e8e2" strokeWidth={1} />
              <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fill="#6b766f">
                {tickFmt(t)}
              </text>
            </g>
          ))}
          {xTicks.map((yr) => (
            <text key={yr} x={x(yr)} y={H - 8} textAnchor="middle" fontSize={11} fill="#6b766f">
              {yr}
            </text>
          ))}
          {series.map((s) => (
            <path
              key={s.key}
              d={s.points.map((p, i) => `${i ? "L" : "M"}${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join("")}
              fill="none"
              stroke={s.color}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}
          {ends.map(({ s, last, ty, ly, show }) => (
            <g key={s.key}>
              <circle cx={x(last[0])} cy={ty} r={4} fill={s.color} stroke="#fff" strokeWidth={2} />
              {show && (
                <text x={x(last[0]) + 9} y={ly} dy="0.32em" fontSize={12} fontWeight={600} fill={s.key === "SSF" ? "#94600f" : s.color}>
                  {fmt(last[1])}
                </text>
              )}
            </g>
          ))}
          {hover != null && (
            <g pointerEvents="none">
              <line x1={hx} x2={hx} y1={M.top} y2={H - M.bottom} stroke="#9aa59e" strokeWidth={1} />
              {rows.map(({ s, p }) =>
                p ? <circle key={s.key} cx={hx} cy={y(p[1])} r={4} fill={s.color} stroke="#fff" strokeWidth={2} /> : null,
              )}
            </g>
          )}
        </svg>
        {hover != null && (
          <div
            role="status"
            className="pointer-events-none absolute top-1 z-10 min-w-[11rem] rounded-xl border border-line bg-white px-3.5 py-2.5 text-[0.85rem] shadow-[0_12px_30px_-12px_rgba(11,42,28,0.35)]"
            style={hx > w / 2 ? { right: w - hx + 12 } : { left: hx + 12 }}
          >
            <p className="text-[0.78rem] font-semibold text-stone">{hover}</p>
            {rows.map(({ s, p }) => (
              <p key={s.key} className="mt-1 flex items-center gap-2">
                <span aria-hidden="true" className="h-0.5 w-3 rounded-full" style={{ background: s.color }} />
                <span className="font-semibold text-ink">{p ? fmt(p[1]) : "No data"}</span>
                <span className="text-stone">{s.name}</span>
              </p>
            ))}
          </div>
        )}
      </div>
      <details className="group mt-3 text-[0.85rem]">
        <summary className="cursor-pointer select-none font-semibold text-pine hover:text-ink">Show the data as a table</summary>
        <div className="mt-3 max-h-64 overflow-auto rounded-lg border border-line">
          <table className="w-full text-left tabular-nums">
            <caption className="sr-only">{`${title} (${unit})`}</caption>
            <thead className="sticky top-0 bg-mist text-stone">
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">Year</th>
                {series.map((s) => (
                  <th key={s.key} scope="col" className="px-3 py-2 font-semibold">{s.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...years].reverse().map((yr) => (
                <tr key={yr} className="border-t border-line">
                  <th scope="row" className="px-3 py-1.5 font-medium text-ink">{yr}</th>
                  {at(yr).map(({ s, p }) => (
                    <td key={s.key} className="px-3 py-1.5 text-stone">{p ? fmt(p[1]) : "–"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
