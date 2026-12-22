"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Download, MapPin } from "lucide-react";
import { pill } from "@/components/data/charts";
import { DotStrip, NODATA, RAMP, StateMap, stateScale } from "@/components/data/nigeria-map";
import { STATES_CSV_PATH } from "@/lib/data/states-csv";
import { Term } from "@/components/site/term";
import {
  HOME_STATE,
  SOURCES,
  STATES,
  STATE_LAYERS,
  ZONES,
  fmtState,
  median,
  rankOf,
  stateByIso,
  type StateLayer,
  type Zone,
} from "@/lib/data/nigeria-states";

const NAMES = Object.fromEntries(STATES.map((s) => [s.iso, s.name]));
type View = "3d" | "map" | "ranking" | "table";
const VIEWS: [View, string][] = [["3d", "3D map"], ["map", "Flat map"], ["ranking", "Ranking"], ["table", "Table"]];

// Fetched only when the map comes near the screen.
const Map3D = dynamic(() => import("@/components/data/nigeria-map-3d"), { ssr: false });

function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
}

/**
 * Nigeria's states on one screen: pick a measure, read it on the map, as a
 * ranking or as a table, and open any state for its full profile.
 */
export function StateExplorer() {
  const [layerId, setLayerId] = useState(STATE_LAYERS[0].id);
  const [view, setView] = useState<View>("3d");
  const [zone, setZone] = useState<Zone | "all">("all");
  const [iso, setIso] = useState(HOME_STATE);
  const [hover, setHover] = useState<{ iso: string; x: number; y: number } | null>(null);
  const [sort, setSort] = useState<{ col: string; dir: 1 | -1 }>({ col: "name", dir: 1 });
  const wrap = useRef<HTMLDivElement>(null);

  const [other, setOther] = useState(false);
  const [near, setNear] = useState(false);
  const [drawn, setDrawn] = useState(false);

  // An earlier survey or a projection, where there is one, in the same colours
  // and heights so the change shows.
  const base = STATE_LAYERS.find((l) => l.id === layerId) ?? STATE_LAYERS[0];
  const alt = base.prev ?? base.next;
  const swap = other && !!alt;
  const layer = useMemo(() => (swap ? { ...base, v: alt!.v, year: alt!.year, prev: undefined, next: undefined } : base), [base, alt, swap]);
  const scale = useMemo(() => stateScale(base), [base]);
  const top = Math.max(...Object.values(base.v), ...Object.values(alt?.v ?? {}));

  useEffect(() => {
    const el = wrap.current;
    if (!el || near) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "500px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  const inZone = (i: string) => zone === "all" || stateByIso(i)?.zone === zone;

  const ranked = useMemo(
    () => Object.entries(layer.v).filter(([i]) => inZone(i)).sort((a, b) => b[1] - a[1]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [layer, zone],
  );
  const max = ranked[0]?.[1] ?? 1;

  const tableRows = useMemo(() => {
    const rows = STATES.filter((s) => inZone(s.iso));
    const { col, dir } = sort;
    return [...rows].sort((a, b) => {
      if (col === "name" || col === "zone") return a[col].localeCompare(b[col]) * dir;
      const l = STATE_LAYERS.find((x) => x.id === col)!;
      return ((l.v[a.iso] ?? -1) - (l.v[b.iso] ?? -1)) * dir;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort, zone]);

  const pick = (next: string) => {
    setIso(next);
    if (window.matchMedia("(max-width: 1023px)").matches) {
      document.getElementById("state-profile")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  const state = stateByIso(iso)!;
  const value = layer.v[iso];
  const rank = rankOf(layer, iso);
  const med = median(Object.values(layer.v));
  const prev = layer.prev?.v[iso];
  const hv = hover ? layer.v[hover.iso] : undefined;

  return (
    <div className="rounded-[6px] border border-[#dde1e4] bg-white p-4 sm:p-6">
      {/* Measure */}
      <div role="group" aria-label="Measure" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {STATE_LAYERS.map((l) => (
          <button key={l.id} type="button" aria-pressed={l.id === layer.id} onClick={() => setLayerId(l.id)} className={pill(l.id === layer.id)}>
            {l.short}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#e6e9ec] pt-4">
        <div role="tablist" aria-label="View" className="inline-flex rounded-[3px] border border-[#cfd5da] p-0.5 text-[0.8125rem] font-semibold">
          {VIEWS.map(([v, name]) => (
            <button
              key={v}
              role="tab"
              aria-selected={view === v}
              type="button"
              onClick={() => {
                setHover(null);
                setDrawn(false);
                setView(v);
              }}
              className={`min-h-10 rounded-[2px] px-3 transition-colors sm:px-3.5 ${view === v ? "bg-[#23282c] text-white" : "text-[#4b535a] hover:bg-[#eef1f4]"}`}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="zone" className="text-[0.8125rem] font-semibold text-[#4b535a]">
            Zone
          </label>
          <select id="zone" value={zone} onChange={(e) => setZone(e.target.value as Zone | "all")} className="min-h-10 rounded-[3px] border border-[#cfd5da] bg-white px-2.5 text-[0.875rem]">
            <option value="all">All 37</option>
            {ZONES.map((z) => (
              <option key={z}>{z}</option>
            ))}
          </select>
          <a href={STATES_CSV_PATH} download="nigeria-states-food-security-tcoefs.csv" className="inline-flex min-h-10 items-center gap-1.5 rounded-[3px] px-3 text-[0.8125rem] font-semibold text-[#1a5fa8] ring-1 ring-inset ring-[#cfd5da] hover:bg-[#eef1f4]">
            <Download aria-hidden="true" className="size-4" /> CSV
          </a>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        <h3 className="text-[1.0625rem] font-semibold leading-snug text-ink">
          <Term id={layer.id}>{layer.title}</Term>, {layer.year}
        </h3>
        {alt && (
          <div role="group" aria-label="Period" className="inline-flex rounded-[3px] border border-[#cfd5da] p-0.5 text-[0.8125rem] font-semibold tabular-nums">
            {(base.prev ? [true, false] : [false, true]).map((v) => (
              <button key={String(v)} type="button" aria-pressed={swap === v} onClick={() => setOther(v)} className={`min-h-9 rounded-[2px] px-3 transition-colors ${swap === v ? "bg-[#1a5fa8] text-white" : "text-[#4b535a] hover:bg-[#eef1f4]"}`}>
                {v ? alt.year : base.year}
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="mt-1 max-w-3xl text-[0.875rem] leading-relaxed text-[#4b535a]">{layer.what}</p>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8">
        <div className="min-w-0">
          {(view === "map" || view === "3d") && (
            <div ref={wrap} className="relative" onPointerLeave={() => setHover(null)}>
              {view === "3d" && near && (
                <div className={`transition-opacity duration-500 ${drawn ? "" : "pointer-events-none absolute inset-0 opacity-0"}`}>
                  <Map3D
                    values={layer.v}
                    max={top}
                    fill={(i) => scale.color(layer.v[i])}
                    dim={(i) => !inZone(i)}
                    selected={iso}
                    names={NAMES}
                    text={(i) => (layer.v[i] == null ? "Not assessed" : fmtState(layer, layer.v[i]))}
                    label={`Map of Nigeria in 3D: ${layer.title.toLowerCase()} in each state, ${layer.year}. The taller and darker the state, the higher the figure. The ranking and table views list every value.`}
                    onPick={pick}
                    onReady={() => setDrawn(true)}
                    onFail={() => setView("map")}
                  />
                </div>
              )}
              <StateMap
                fill={(i) => scale.color(layer.v[i])}
                selected={iso}
                dim={(i) => !inZone(i)}
                onPick={pick}
                onHover={(i, e) => {
                  if (!i || !e || !wrap.current) return setHover(null);
                  const r = wrap.current.getBoundingClientRect();
                  setHover({ iso: i, x: e.clientX - r.left, y: e.clientY - r.top });
                }}
                label={`Map of ${layer.title.toLowerCase()} in each of Nigeria's 36 states and the FCT, ${layer.year}. ${state.name} is outlined. The ranking and table views list every value.`}
                className={`max-h-[34rem] ${view === "3d" && drawn ? "hidden" : ""}`}
              />
              {hover && (
                <div
                  className="pointer-events-none absolute z-10 whitespace-nowrap rounded-[3px] bg-[#23282c] px-3 py-2 text-[0.8125rem] text-white"
                  style={{ left: hover.x + 12, top: hover.y + 12, transform: wrap.current && hover.x > wrap.current.clientWidth - 190 ? "translateX(calc(-100% - 24px))" : undefined }}
                >
                  <p className="font-semibold">{NAMES[hover.iso]}</p>
                  <p className="mt-0.5 tabular-nums text-[#dfe4e8]">
                    <span className="font-semibold text-white">{hv == null ? "Not assessed" : fmtState(layer, hv)}</span>
                    {hv != null && ` · ${ordinal(rankOf(layer, hover.iso)!.rank)} of ${rankOf(layer, hover.iso)!.of}`}
                  </p>
                </div>
              )}
              <ul className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.75rem] text-[#4b535a]" aria-label="Legend">
                {scale.legend.map((l) => (
                  <li key={l.label} className="flex items-center gap-1.5">
                    <span aria-hidden="true" className="h-3 w-5 rounded-[1px]" style={{ background: l.color }} />
                    <span className="tabular-nums">{l.label}</span>
                  </li>
                ))}
                {Object.keys(layer.v).length < STATES.length && (
                  <li className="flex items-center gap-1.5">
                    <span aria-hidden="true" className="h-3 w-5 rounded-[1px]" style={{ background: NODATA }} />
                    Not assessed
                  </li>
                )}
                <li className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-3 rounded-full border-2 border-white bg-[#d0312d] ring-1 ring-[#d0312d]" />
                  The Centre
                </li>
              </ul>
              <p className="mt-2 text-[0.75rem] text-[#6b737b]">
                {view === "3d" && drawn ? "The taller the state, the higher the figure. Drag to turn the map; tap a state to see its figures." : "Tap or click a state to see its figures."}
              </p>
            </div>
          )}

          {view === "ranking" && (
            <ol className="space-y-1" aria-label={`States ranked by ${layer.title.toLowerCase()}`}>
              {ranked.map(([i, v], n) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => pick(i)}
                    aria-current={i === iso || undefined}
                    className={`grid w-full grid-cols-[1.75rem_minmax(0,8.5rem)_minmax(0,1fr)_4.5rem] items-center gap-2 rounded-[3px] px-1.5 py-1 text-left text-[0.8125rem] hover:bg-[#f1f4f6] ${i === iso ? "bg-[#eaf1f9]" : ""}`}
                  >
                    <span className="tabular-nums text-[#6b737b]">{zone === "all" ? n + 1 : rankOf(layer, i)!.rank}</span>
                    <span className={`truncate ${i === iso ? "font-bold text-[#1a5fa8]" : "font-medium text-ink"}`}>
                      {NAMES[i]}
                      {i === HOME_STATE && <MapPin aria-label="Home of the Centre" className="ml-1 inline size-3.5 text-[#d0312d]" />}
                    </span>
                    <span className="h-3.5 overflow-hidden rounded-r-[3px]">
                      <span className="block h-full rounded-r-[3px]" style={{ width: `${Math.max(2, (v / max) * 100)}%`, background: i === iso ? "#1a5fa8" : RAMP[2] }} />
                    </span>
                    <span className="text-right tabular-nums font-semibold text-ink">{fmtState(layer, v)}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}

          {view === "table" && (
            <div className="max-h-[36rem] overflow-auto rounded-[3px] border border-[#dde1e4]">
              <table className="w-full min-w-[54rem] border-collapse text-[0.8125rem]">
                <caption className="sr-only">Food security and nutrition figures for Nigeria&apos;s states. Select a column heading to sort.</caption>
                <thead className="sticky top-0 z-[1] bg-[#f3f5f7]">
                  <tr>
                    {[{ id: "name", label: "State" }, { id: "zone", label: "Zone" }, ...STATE_LAYERS.map((l) => ({ id: l.id, label: l.short }))].map((c) => (
                      <th key={c.id} scope="col" aria-sort={sort.col === c.id ? (sort.dir === 1 ? "ascending" : "descending") : undefined} className="border-b border-[#dde1e4] px-2.5 py-2 text-left font-semibold text-[#2b3238]">
                        <button type="button" onClick={() => setSort((s) => ({ col: c.id, dir: s.col === c.id ? ((-s.dir) as 1 | -1) : c.id === "name" || c.id === "zone" ? 1 : -1 }))} className="inline-flex items-center gap-1 hover:text-[#1a5fa8]">
                          {c.label}
                          <span aria-hidden="true" className="text-[#8a9298]">{sort.col === c.id ? (sort.dir === 1 ? "↑" : "↓") : "↕"}</span>
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tableRows.map((s) => (
                    <tr key={s.iso} className={`border-b border-[#eef0f2] ${s.iso === iso ? "bg-[#eaf1f9]" : "hover:bg-[#f8f9fa]"}`}>
                      <th scope="row" className="px-2.5 py-1.5 text-left font-semibold">
                        <Link href={`/data/states/${s.slug}`} className="text-[#1a5fa8] underline-offset-2 hover:underline">
                          {s.name}
                        </Link>
                      </th>
                      <td className="whitespace-nowrap px-2.5 py-1.5 text-[#4b535a]">{s.zone}</td>
                      {STATE_LAYERS.map((l) => (
                        <td key={l.id} className={`whitespace-nowrap px-2.5 py-1.5 text-right tabular-nums ${l.id === layer.id ? "font-semibold text-ink" : "text-[#4b535a]"}`}>
                          {l.v[s.iso] != null ? (l.format === "count" ? fmtState(l, l.v[s.iso]) : l.v[s.iso].toFixed(1)) : "–"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Profile of the selected state */}
        <aside id="state-profile" aria-live="polite" className="scroll-mt-28 rounded-[4px] bg-[#f3f5f7] p-5">
          <label htmlFor="state-pick" className="text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[#5c656d]">
            State
          </label>
          <select id="state-pick" value={iso} onChange={(e) => setIso(e.target.value)} className="mt-1.5 min-h-10 w-full rounded-[3px] border border-[#cfd5da] bg-white px-2.5 text-[0.9375rem] font-semibold">
            {STATES.map((s) => (
              <option key={s.iso} value={s.iso}>
                {s.name}
              </option>
            ))}
          </select>
          <p className="mt-2 text-[0.8125rem] text-[#4b535a]">
            {state.zone} · capital {state.capital}
          </p>
          {iso === HOME_STATE && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-[3px] bg-white px-2 py-1 text-[0.75rem] font-semibold text-[#b02824]">
              <MapPin aria-hidden="true" className="size-3.5" /> Home of the Centre
            </p>
          )}

          <p className="mt-5 text-[0.8125rem] font-semibold text-[#4b535a]">{layer.title}</p>
          <p className="mt-1 font-display text-[2.5rem] font-bold leading-none tabular-nums text-ink">{value != null ? fmtState(layer, value) : "Not assessed"}</p>
          {rank && (
            <p className="mt-2 text-[0.875rem] text-[#2b3238]">
              {ordinal(rank.rank)} highest of {rank.of}. Median state: {fmtState(layer, med)}.
            </p>
          )}
          {prev != null && value != null && (
            <p className="mt-1 text-[0.875rem] text-[#2b3238]">
              {layer.prev!.year}: {fmtState(layer, prev)} ({value - prev > 0 ? "up" : "down"} {Math.abs(value - prev).toFixed(1)} points)
            </p>
          )}
          {layer.next?.v[iso] != null && (
            <p className="mt-1 text-[0.875rem] text-[#2b3238]">
              Projected for {layer.next.year}: {fmtState(layer, layer.next.v[iso])}
            </p>
          )}
          {value != null && <DotStrip layer={layer} iso={iso} names={NAMES} />}

          <dl className="mt-5 divide-y divide-[#dde1e4] border-y border-[#dde1e4] text-[0.8125rem]">
            {STATE_LAYERS.filter((l) => l.id !== layer.id).slice(0, 5).map((l: StateLayer) => (
              <div key={l.id} className="flex justify-between gap-3 py-2">
                <dt className="text-[#4b535a]">{l.short}</dt>
                <dd className="tabular-nums font-semibold text-ink">{l.v[iso] != null ? fmtState(l, l.v[iso]) : "–"}</dd>
              </div>
            ))}
          </dl>
          <Link href={`/data/states/${state.slug}`} className="mt-4 inline-flex min-h-10 items-center gap-1.5 text-[0.875rem] font-semibold text-[#1a5fa8] hover:underline">
            {state.name} in full <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </aside>
      </div>

      <p className="mt-5 border-t border-[#e6e9ec] pt-3 text-[0.75rem] leading-relaxed text-[#6b737b]">
        Source: {SOURCES[layer.source].name}. {SOURCES[layer.source].cite} Boundaries: geoBoundaries (CC BY 4.0).
      </p>
    </div>
  );
}
