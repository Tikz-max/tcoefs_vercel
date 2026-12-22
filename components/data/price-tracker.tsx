"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { niceStep, pill } from "@/components/data/charts";
import { PRICE_GROUPS, monthName, type PriceGroup, type PriceRow } from "@/lib/data/food-format";

const RANGES = [
  { label: "1 year", months: 12 },
  { label: "5 years", months: 60 },
  { label: "10 years", months: 120 },
  { label: "Since 1990", months: 9999 },
];
const one = (v: number) => v.toFixed(1);

function Change({ now, then, label }: { now: number; then?: number; label: string }) {
  if (!then) return null;
  const c = (now / then - 1) * 100;
  const Icon = c > 0 ? ArrowUp : ArrowDown;
  const flat = Math.abs(c) < 0.05;
  return (
    <span className="flex items-center gap-1 whitespace-nowrap text-[0.75rem] text-[#4b535a] tabular-nums">
      {!flat && <Icon aria-hidden="true" className="size-3" />}
      <span>
        <span className="sr-only">{flat ? "" : c > 0 ? "up " : "down "}</span>
        {flat ? "No change" : `${one(Math.abs(c))}%`} {label}
      </span>
    </span>
  );
}

/**
 * FAO's Food Price Index by month. All six lines stay in view in grey; the
 * chosen food is drawn in blue, with its latest figure and changes above.
 */
export function PriceTracker({ rows }: { rows: PriceRow[] }) {
  const [group, setGroup] = useState<PriceGroup>("all");
  const [months, setMonths] = useState(60);
  const [hover, setHover] = useState<number | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(720);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pts = useMemo(() => rows.slice(-months - 1), [rows, months]);
  const gi = PRICE_GROUPS.findIndex((g) => g.key === group) + 1;
  const name = PRICE_GROUPS[gi - 1].name;
  const last = rows[rows.length - 1];
  const val = (r: PriceRow | undefined, i: number) => r?.[i] as number;

  const H = 320;
  const M = { top: 14, right: 58, bottom: 30, left: 38 };
  const { x, y, ticks } = useMemo(() => {
    const all = pts.flatMap((r) => r.slice(1) as number[]);
    const step = niceStep(Math.max(...all) - Math.min(...all), 5);
    const lo = Math.floor(Math.min(...all) / step) * step;
    const hi = Math.ceil(Math.max(...all) / step) * step;
    return {
      x: (i: number) => M.left + (i / Math.max(1, pts.length - 1)) * (w - M.left - M.right),
      y: (v: number) => M.top + (1 - (v - lo) / (hi - lo)) * (H - M.top - M.bottom),
      ticks: Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step),
    };
  }, [pts, w, M.left, M.right, M.top, M.bottom]);

  const xt = useMemo(() => {
    if (pts.length <= 14) {
      const each = w < 520 ? 3 : 2;
      return pts.map((r, i) => ({ i, t: monthName(r[0], "short").replace(/ \d\d(\d\d)$/, " ’$1") })).filter(({ i }) => (pts.length - 1 - i) % each === 0);
    }
    const jan = pts.map((r, i) => ({ i, t: r[0].slice(0, 4), m: r[0].slice(5) })).filter((d) => d.m === "01");
    const each = [1, 2, 5, 10].find((e) => jan.length / e <= (w - 96) / 48) ?? 10;
    return jan.filter((d) => Number(d.t) % each === 0);
  }, [pts, w]);
  const line = (k: number) => pts.map((r, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(val(r, k)).toFixed(1)}`).join("");
  const at = hover != null && hover < pts.length ? hover : null;

  return (
    <div className="rounded-[6px] border border-[#dde1e4] bg-white p-4 sm:p-6">
      <h3 className="text-[1.0625rem] font-semibold leading-snug text-ink">World food prices, {monthName(last[0])}</h3>
      <p className="mt-1 max-w-3xl text-[0.875rem] leading-relaxed text-[#4b535a]">
        FAO&apos;s Food Price Index. The 2014 to 2016 average is 100, so 150 means prices are half as high again. Pick a food to follow it.
      </p>

      <div role="group" aria-label="Food" className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
        {PRICE_GROUPS.map((g, i) => {
          const on = g.key === group;
          return (
            <button
              key={g.key}
              type="button"
              aria-pressed={on}
              onClick={() => setGroup(g.key)}
              className={`rounded-[4px] border-t-[3px] px-3 pb-2.5 pt-2 text-left transition-colors ${on ? "border-[#1a5fa8] bg-[#eaf1f9]" : "border-transparent bg-[#f3f5f7] hover:bg-[#e9edf0]"}`}
            >
              <span className={`block text-[0.8125rem] font-semibold ${on ? "text-[#1a5fa8]" : "text-[#2b3238]"}`}>{g.name}</span>
              <span className="mt-0.5 block text-[1.5rem] font-semibold leading-tight text-ink tabular-nums">{one(val(last, i + 1))}</span>
              <Change now={val(last, i + 1)} then={val(rows[rows.length - 2], i + 1)} label="in a month" />
              <Change now={val(last, i + 1)} then={val(rows[rows.length - 13], i + 1)} label="in a year" />
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-[#e6e9ec] pt-4">
        <ul aria-label="Legend" className="flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem] text-[#3b434a]">
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="h-[3px] w-5 rounded bg-[#1a5fa8]" /> {name}
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="h-[2px] w-5 rounded bg-[#c3cad0]" /> The other groups
          </li>
        </ul>
        <div role="group" aria-label="Period" className="flex flex-wrap gap-1.5">
          {RANGES.map((r) => (
            <button key={r.label} type="button" aria-pressed={months === r.months} onClick={() => setMonths(r.months)} className={pill(months === r.months)}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div ref={wrap} className="relative mt-3 select-none">
        <svg
          width={w}
          height={H}
          role="img"
          tabIndex={0}
          aria-label={`Line chart: FAO price index for ${name.toLowerCase()}, ${monthName(pts[0][0])} to ${monthName(last[0])}. Use the arrow keys to read each month.`}
          className="block touch-pan-y overflow-visible outline-none focus-visible:ring-2 focus-visible:ring-[#1a5fa8]/40"
          onPointerMove={(e) => {
            const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
            setHover(Math.min(pts.length - 1, Math.max(0, Math.round(((px - M.left) / (w - M.left - M.right)) * (pts.length - 1)))));
          }}
          onPointerLeave={() => setHover(null)}
          onBlur={() => setHover(null)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            e.preventDefault();
            setHover((h) => Math.min(pts.length - 1, Math.max(0, h == null ? pts.length - 1 : h + (e.key === "ArrowRight" ? 1 : -1))));
          }}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={M.left} x2={w - M.right} y1={y(t)} y2={y(t)} stroke={t === 100 ? "#8d959c" : "#dfe3e6"} strokeDasharray={t === 100 ? undefined : "3 3"} />
              <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fill="#6b737b" className="tabular-nums">
                {t}
              </text>
            </g>
          ))}
          {xt.map(({ i, t }) => (
            <text key={i} x={x(i)} y={H - 9} textAnchor="middle" fontSize={11} fill="#6b737b" className="tabular-nums">
              {t}
            </text>
          ))}
          {PRICE_GROUPS.map((g, i) => (i + 1 === gi ? null : <path key={g.key} d={line(i + 1)} fill="none" stroke="#c3cad0" strokeWidth={1.25} strokeLinejoin="round" />))}
          <path d={line(gi)} fill="none" stroke="#1a5fa8" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={x(pts.length - 1)} cy={y(val(last, gi))} r={4} fill="#1a5fa8" stroke="#fff" strokeWidth={2} />
          <text x={x(pts.length - 1) + 9} y={y(val(last, gi))} dy="0.34em" fontSize={13} fontWeight={700} fill="#14201a" className="tabular-nums">
            {one(val(last, gi))}
          </text>
          {at != null && (
            <g pointerEvents="none">
              <line x1={x(at)} x2={x(at)} y1={M.top} y2={H - M.bottom} stroke="#8d959c" strokeDasharray="2 2" />
              <circle cx={x(at)} cy={y(val(pts[at], gi))} r={4.5} fill="#fff" stroke="#1a5fa8" strokeWidth={2.25} />
            </g>
          )}
        </svg>
        {at != null && (
          <div
            role="status"
            className="pointer-events-none absolute top-1 z-10 min-w-[11rem] rounded-[3px] bg-[#23282c] px-3 py-2.5 text-[0.8125rem] text-white shadow-[0_6px_18px_-8px_rgba(0,0,0,0.5)]"
            style={x(at) > w / 2 ? { right: w - x(at) + 12 } : { left: x(at) + 12 }}
          >
            <p className="text-[0.75rem] font-semibold text-[#b9c1c8]">{monthName(pts[at][0])}</p>
            {PRICE_GROUPS.map((g, i) => (
              <p key={g.key} className={`mt-0.5 flex justify-between gap-5 tabular-nums ${i + 1 === gi ? "font-semibold text-white" : "text-[#c5ccd2]"}`}>
                <span>{g.name}</span>
                <span>{one(val(pts[at], i + 1))}</span>
              </p>
            ))}
          </div>
        )}
      </div>

      <details className="mt-3 border-t border-[#e6e9ec] pt-3 text-[0.8125rem]">
        <summary className="cursor-pointer font-semibold text-[#1a5fa8]">See the last 12 months as a table</summary>
        <div className="mt-3 overflow-x-auto rounded-[3px] border border-[#e1e4e7]">
          <table className="w-full min-w-[34rem] text-right tabular-nums">
            <thead className="bg-[#f4f5f6] text-[#4b535a]">
              <tr>
                <th scope="col" className="px-3 py-2 text-left font-semibold">Month</th>
                {PRICE_GROUPS.map((g) => (
                  <th key={g.key} scope="col" className="px-3 py-2 font-semibold">{g.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(-12).reverse().map((r) => (
                <tr key={r[0]} className="border-t border-[#eceef0]">
                  <th scope="row" className="whitespace-nowrap px-3 py-1.5 text-left font-medium text-ink">{monthName(r[0])}</th>
                  {PRICE_GROUPS.map((g, i) => (
                    <td key={g.key} className="px-3 py-1.5 text-[#374047]">{one(val(r, i + 1))}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
