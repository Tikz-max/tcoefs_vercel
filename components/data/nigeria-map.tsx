import type { PointerEvent } from "react";
import geo from "@/lib/data/nigeria-states-geo.json";
import { fmtState, type StateLayer } from "@/lib/data/nigeria-states";

type Geo = { w: number; h: number; jos: [number, number]; states: { iso: string; d: string; c: [number, number] }[] };
export const NG_GEO = geo as Geo;

// One hue, light to dark: the darker the state, the higher the value.
export const RAMP = ["#d6e4f2", "#a7c4e2", "#6d9dcf", "#3a73b4", "#174a87"];
export const NODATA = "#e8eaec";
export const PIN = "#d0312d";

function nice(v: number, span: number) {
  const unit = span >= 2e6 ? 1e5 : span >= 2e5 ? 1e4 : span >= 200 ? 10 : span >= 20 ? 1 : 0.1;
  return Math.round(v / unit) * unit;
}

/** Quintile breaks of the states' values, rounded to readable numbers. */
export function stateScale(layer: StateLayer) {
  const vals = Object.values(layer.v).sort((a, b) => a - b);
  const span = vals[vals.length - 1] - vals[0];
  const br = [...new Set([0.2, 0.4, 0.6, 0.8].map((p) => nice(vals[Math.floor(p * (vals.length - 1))], span)))];
  const color = (v?: number) => (v == null ? NODATA : RAMP[Math.min(RAMP.length - 1, br.filter((b) => v >= b).length + (RAMP.length - 1 - br.length))]);
  const legend = [`Under ${fmtState(layer, br[0])}`];
  for (let i = 1; i < br.length; i++) legend.push(`${fmtState(layer, br[i - 1])} to ${fmtState(layer, br[i])}`);
  legend.push(`${fmtState(layer, br[br.length - 1])} and over`);
  return { color, legend: legend.map((label, i) => ({ label, color: RAMP[RAMP.length - legend.length + i] })) };
}

/**
 * Nigeria's 36 states and the FCT as an SVG choropleth. Without handlers it is
 * a still picture (used on the state pages); the explorer passes handlers.
 */
export function StateMap({
  fill,
  selected,
  dim,
  label,
  showJos = true,
  onPick,
  onHover,
  className = "",
}: {
  fill: (iso: string) => string;
  selected?: string | null;
  dim?: (iso: string) => boolean;
  label: string;
  showJos?: boolean;
  onPick?: (iso: string) => void;
  onHover?: (iso: string | null, e?: PointerEvent<SVGPathElement>) => void;
  className?: string;
}) {
  const sel = NG_GEO.states.find((s) => s.iso === selected);
  const [jx, jy] = NG_GEO.jos;
  return (
    <svg viewBox={`-4 -4 ${NG_GEO.w + 8} ${NG_GEO.h + 8}`} role="img" aria-label={label} className={`block h-auto w-full ${className}`}>
      {NG_GEO.states.map((s) => {
        const faded = dim?.(s.iso);
        return (
          <path
            key={s.iso}
            d={s.d}
            fill={fill(s.iso)}
            fillOpacity={faded ? 0.25 : 1}
            stroke="#fff"
            strokeWidth={0.8}
            strokeLinejoin="round"
            onClick={onPick ? () => onPick(s.iso) : undefined}
            onPointerMove={onHover ? (e) => onHover(s.iso, e) : undefined}
            className={onPick ? "cursor-pointer transition-[fill-opacity] hover:opacity-85" : undefined}
          />
        );
      })}
      {sel && <path d={sel.d} fill="none" stroke="#1b2024" strokeWidth={2.2} strokeLinejoin="round" pointerEvents="none" />}
      {showJos && (
        <g pointerEvents="none" aria-hidden="true">
          <circle cx={jx} cy={jy} r={6} fill="#fff" />
          <circle cx={jx} cy={jy} r={4} fill={PIN} />
          <text x={jx + 9} y={jy + 4} fontSize={13} fontWeight={700} className="max-sm:hidden" fill="#1b2024" stroke="#fff" strokeWidth={3} paintOrder="stroke">
            TCoEFS, Jos
          </text>
        </g>
      )}
    </svg>
  );
}

/** Every state's value on one line, with one state picked out and the median marked. */
export function DotStrip({ layer, iso, names }: { layer: StateLayer; iso: string; names: Record<string, string> }) {
  const entries = Object.entries(layer.v).sort((a, b) => a[1] - b[1]);
  const lo = entries[0];
  const hi = entries[entries.length - 1];
  const W = 320;
  const x = (v: number) => 8 + ((v - lo[1]) / (hi[1] - lo[1] || 1)) * (W - 16);
  const vals = entries.map((e) => e[1]);
  const mid = vals.length % 2 ? vals[(vals.length - 1) / 2] : (vals[vals.length / 2 - 1] + vals[vals.length / 2]) / 2;
  const me = layer.v[iso];
  return (
    <figure className="mt-4">
      <svg viewBox={`0 0 ${W} 34`} className="block h-auto w-full" role="img" aria-label={`${names[iso]} ${fmtState(layer, me)} against ${entries.length} states, from ${fmtState(layer, lo[1])} in ${names[lo[0]]} to ${fmtState(layer, hi[1])} in ${names[hi[0]]}. Median ${fmtState(layer, mid)}.`}>
        <line x1={8} x2={W - 8} y1={17} y2={17} stroke="#dde1e4" strokeWidth={2} strokeLinecap="round" />
        <line x1={x(mid)} x2={x(mid)} y1={6} y2={28} stroke="#7d878f" strokeWidth={1.5} strokeDasharray="2 2" />
        {entries.map(([k, v]) => (k === iso ? null : <circle key={k} cx={x(v)} cy={17} r={4} fill="#b9c2c9" stroke="#fff" strokeWidth={1.5} />))}
        <circle cx={x(me)} cy={17} r={7} fill="#1a5fa8" stroke="#fff" strokeWidth={2} />
      </svg>
      <figcaption className="mt-1 flex justify-between gap-3 text-[0.75rem] text-[#5c656d]">
        <span>
          Lowest: {names[lo[0]]} {fmtState(layer, lo[1])}
        </span>
        <span className="text-center">Median {fmtState(layer, mid)}</span>
        <span className="text-right">
          Highest: {names[hi[0]]} {fmtState(layer, hi[1])}
        </span>
      </figcaption>
    </figure>
  );
}
