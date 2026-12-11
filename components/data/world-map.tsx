"use client";

import { useEffect, useMemo, useState } from "react";
import { makeFmt } from "@/components/data/charts";
import type { Indicator, MapData } from "@/lib/data/food-format";

type Shape = { id: string; n: string; a?: 1; d: string };
type World = { w: number; h: number; africa: [number, number, number, number]; c: Shape[] };

// One hue, light to dark: the darker the country, the higher the value.
const RAMP = ["#d6e4f2", "#a7c4e2", "#6d9dcf", "#3a73b4", "#174a87"];
const NODATA = "#e8eaec";
const FOCUS = "#d0312d";

let worldP: Promise<World> | null = null;
const mapP = new Map<string, Promise<MapData | null>>();

const loadWorld = () => (worldP ??= fetch("/world-110m.json").then((r) => r.json() as Promise<World>));
const loadMap = (id: string) => {
  if (!mapP.has(id)) {
    mapP.set(
      id,
      fetch(`/api/food-map/${id}`)
        .then((r) => (r.ok ? (r.json() as Promise<MapData>) : null))
        .catch(() => null),
    );
  }
  return mapP.get(id)!;
};

function niceRound(v: number, span: number) {
  const unit = span >= 2000 ? 100 : span >= 200 ? 10 : span >= 20 ? 1 : 0.1;
  return Math.round(v / unit) * unit;
}

/** Breaks at the quintiles of the values shown, rounded to readable numbers. */
function breaks(values: number[]) {
  const s = [...values].sort((a, b) => a - b);
  if (s.length < 5) return [];
  const span = s[s.length - 1] - s[0];
  const q = [0.2, 0.4, 0.6, 0.8].map((p) => niceRound(s[Math.floor(p * (s.length - 1))], span));
  return [...new Set(q)];
}

/**
 * Choropleth of the latest value for every country, as on the Map tab of a
 * World Bank indicator page. Opens on Africa with Nigeria outlined.
 */
export function WorldMap({ ind }: { ind: Indicator }) {
  const [world, setWorld] = useState<World | null>(null);
  const [data, setData] = useState<MapData | null | undefined>(undefined);
  const [scope, setScope] = useState<"africa" | "world">("africa");
  const [hover, setHover] = useState<{ s: Shape; x: number; y: number } | null>(null);
  const fmt = makeFmt(ind.format);

  useEffect(() => {
    let live = true;
    setData(undefined);
    Promise.all([loadWorld(), loadMap(ind.id)]).then(([w, d]) => {
      if (!live) return;
      setWorld(w);
      setData(d);
    });
    return () => {
      live = false;
    };
  }, [ind.id]);

  const view = useMemo(() => {
    if (!world || !data) return null;
    const drawn = new Set(world.c.map((c) => c.id).filter(Boolean));
    const byId = new Map(data.v.filter(([id]) => drawn.has(id)).map(([id, yr, v]) => [id, { yr, v }]));
    const inScope = world.c.filter((c) => scope === "world" || c.a);
    const vals = inScope.map((c) => byId.get(c.id)?.v).filter((v): v is number => v != null);
    const br = breaks(vals);
    const color = (v?: number) => (v == null ? NODATA : RAMP[Math.min(RAMP.length - 1, br.filter((b) => v >= b).length + (RAMP.length - 1 - br.length))]);
    const ranked = inScope
      .map((c) => ({ id: c.id, v: byId.get(c.id)?.v }))
      .filter((r): r is { id: string; v: number } => r.v != null)
      .sort((a, b) => b.v - a.v);
    const pos = ranked.findIndex((r) => r.id === "NGA");
    return { byId, br, color, ranked, pos };
  }, [world, data, scope]);

  const box =
    world && scope === "africa"
      ? (() => {
          const [x0, y0, x1, y1] = world.africa;
          const pad = 8;
          return `${x0 - pad} ${y0 - pad} ${x1 - x0 + pad * 2} ${y1 - y0 + pad * 2}`;
        })()
      : world
        ? `0 0 ${world.w} ${world.h}`
        : "0 0 960 470";

  const ng = view?.byId.get("NGA");
  const scopeName = scope === "africa" ? "African countries" : "countries";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Map area" className="inline-flex rounded-[3px] border border-[#cfd5da] p-0.5 text-[0.8125rem] font-semibold">
          {(["africa", "world"] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={scope === s}
              onClick={() => setScope(s)}
              className={`rounded-[2px] px-3 py-1 capitalize transition-colors ${scope === s ? "bg-[#1a5fa8] text-white" : "text-[#4b535a] hover:bg-[#eef1f4]"}`}
            >
              {s}
            </button>
          ))}
        </div>
        {view && ng && view.pos >= 0 && (
          <p className="text-[0.8125rem] text-[#4b535a]">
            <span className="font-semibold text-ink">Nigeria {fmt(ng.v)}</span> ({ng.yr}) · {ordinal(view.pos + 1)} highest of {view.ranked.length} {scopeName}
          </p>
        )}
      </div>

      <div className="relative mt-3" onPointerLeave={() => setHover(null)}>
        {!world || data === undefined ? (
          <div className="h-[clamp(15rem,62vw,27rem)] w-full animate-pulse rounded-[3px] bg-[#f1f3f5]" aria-label="Loading map" />
        ) : !view ? (
          <p className="py-16 text-center text-[0.875rem] text-[#6b737b]">The map could not be loaded. The chart and table still show the figures.</p>
        ) : (
          <svg viewBox={box} role="img" aria-label={`Map of ${ind.name}, most recent value for each of the ${scopeName}. Nigeria is outlined in red.`} className={`block w-full ${scope === "africa" ? "h-[clamp(15rem,62vw,27rem)]" : "h-auto"}`}>
            <rect x="-2000" y="-2000" width="5000" height="5000" fill="#fff" />
            {world.c.map((c) => {
              const v = view.byId.get(c.id)?.v;
              const dim = scope === "africa" && !c.a;
              return (
                <path
                  key={c.n}
                  d={c.d}
                  fill={dim ? "#f1f3f5" : view.color(v)}
                  stroke="#fff"
                  strokeWidth={scope === "africa" ? 0.4 : 0.5}
                  onPointerMove={dim ? undefined : (e) => {
                    const r = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
                    setHover({ s: c, x: e.clientX - r.left, y: e.clientY - r.top });
                  }}
                  className={dim ? undefined : "cursor-default hover:opacity-80"}
                />
              );
            })}
            {world.c
              .filter((c) => c.id === "NGA")
              .map((c) => (
                <path key="focus" d={c.d} fill="none" stroke={FOCUS} strokeWidth={scope === "africa" ? 1.2 : 1} pointerEvents="none" />
              ))}
          </svg>
        )}
        {hover && view && (
          <div
            className="pointer-events-none absolute z-10 whitespace-nowrap rounded-[3px] bg-[#23282c] px-3 py-2 text-[0.8125rem] text-white"
            style={{ left: hover.x + 12, top: hover.y + 12, transform: hover.x > 260 ? "translateX(calc(-100% - 24px))" : undefined }}
          >
            <p className="font-semibold">{hover.s.n}</p>
            <p className="mt-0.5 tabular-nums text-[#dfe4e8]">
              {view.byId.get(hover.s.id) ? (
                <>
                  <span className="font-semibold text-white">{fmt(view.byId.get(hover.s.id)!.v)}</span> ({view.byId.get(hover.s.id)!.yr})
                </>
              ) : (
                "No data"
              )}
            </p>
          </div>
        )}
      </div>

      {view && view.br.length > 0 && (
        <ul className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.75rem] text-[#4b535a]" aria-label="Legend">
          {legendRows(view.br, fmt).map((label, i) => (
            <li key={label} className="flex items-center gap-1.5">
              <span aria-hidden="true" className="h-3 w-5 rounded-[1px]" style={{ background: RAMP[RAMP.length - legendRows(view.br, fmt).length + i] }} />
              <span className="tabular-nums">{label}</span>
            </li>
          ))}
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="h-3 w-5 rounded-[1px]" style={{ background: NODATA }} />
            No data
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="h-3 w-5 rounded-[1px] border-2" style={{ borderColor: FOCUS }} />
            Nigeria
          </li>
        </ul>
      )}
      {data && <p className="mt-2 text-[0.75rem] text-[#6b737b]">Most recent value for each country, where reported. Boundaries: Natural Earth.</p>}
    </div>
  );
}

function legendRows(br: number[], fmt: (v: number) => string) {
  const rows = [`Under ${fmt(br[0])}`];
  for (let i = 1; i < br.length; i++) rows.push(`${fmt(br[i - 1])} – ${fmt(br[i])}`);
  rows.push(`${fmt(br[br.length - 1])} and over`);
  return rows;
}

function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
}
