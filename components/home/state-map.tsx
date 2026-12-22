"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { CapsTitle } from "@/components/site/ui";
import { Term } from "@/components/site/term";
import {
  DotStrip,
  PIN,
  StateMap,
  stateScale,
} from "@/components/data/nigeria-map";
import {
  HOME_STATE,
  SOURCES,
  STATES,
  fmtState,
  layerById,
  rankOf,
  stateByIso,
  type StateLayer,
} from "@/lib/data/nigeria-states";

// Fetched only when someone asks for the 3D view.
const Map3D = dynamic(() => import("@/components/data/nigeria-map-3d"), {
  ssr: false,
  loading: () => <div className="aspect-[600/498] w-full" />,
});
const canDraw3D = () => {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
};

const NAMES = Object.fromEntries(STATES.map((s) => [s.iso, s.name]));
const LAYERS = ["stunting", "mpi", "food-inflation"]
  .map((id) => layerById(id))
  .filter((l): l is StateLayer => !!l);
const BY_NAME = [...STATES].sort((a, b) => a.name.localeCompare(b.name));
const LEAD: Record<string, ReactNode> = {
  stunting: (
    <>
      The share of children under five who are <Term id="stunting">stunted</Term>
    </>
  ),
  mpi: (
    <>
      The share of people in <Term id="mpi">multidimensional poverty</Term>
    </>
  ),
  "food-inflation": <Term id="food-inflation">Food inflation</Term>,
};

function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
}

/**
 * The homepage's taste of the state data: three measures on a small map of
 * Nigeria. Hover or tap a state (or pick one from the list) to read it; the
 * full explorer with nine measures is on /data.
 */
export default function StateMapTeaser() {
  const [layerId, setLayerId] = useState(LAYERS[0].id);
  const [iso, setIso] = useState(HOME_STATE);
  const [hover, setHover] = useState<string | null>(null);
  const [solid, setSolid] = useState(false);
  const [no3D, setNo3D] = useState(false);

  const layer = LAYERS.find((l) => l.id === layerId) ?? LAYERS[0];
  const scale = useMemo(() => stateScale(layer), [layer]);
  const shown = hover ?? iso;
  const state = stateByIso(shown)!;
  const value = layer.v[shown];
  const rank = rankOf(layer, shown);
  const sorted = useMemo(
    () => Object.entries(layer.v).sort((a, b) => b[1] - a[1]),
    [layer],
  );
  const [hiIso, hiVal] = sorted[0];
  const [loIso, loVal] = sorted[sorted.length - 1];

  return (
    <section aria-labelledby="states-title" className="bg-white py-20 sm:py-24">
      <div className="shell grid gap-8 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-7">
        <div className="lg:col-span-4 lg:col-start-1 lg:row-start-1">
          <p className="eyebrow text-stone">Nigeria, state by state</p>
          <h2
            id="states-title"
            className="display title-caps display-lg mt-3 text-forest"
          >
            <CapsTitle text="Where the *need is greatest*" />
          </h2>
          <p className="mt-5 text-[1.0625rem] leading-relaxed text-stone">
            National averages hide wide gaps. {LEAD[layer.id] ?? layer.title}{" "}
            ranges from{" "}
            <strong className="text-ink">{fmtState(layer, loVal)}</strong> in{" "}
            {NAMES[loIso]} to{" "}
            <strong className="text-ink">{fmtState(layer, hiVal)}</strong> in{" "}
            {NAMES[hiIso]}.
          </p>

          <div
            role="group"
            aria-label="Measure"
            className="mt-6 flex flex-wrap gap-2"
          >
            {LAYERS.map((l) => {
              const on = l.id === layer.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setLayerId(l.id)}
                  className={`inline-flex min-h-10 items-center rounded-full px-4 text-[0.875rem] font-semibold transition-colors ${
                    on
                      ? "bg-forest text-white"
                      : "border border-leaf/50 text-leaf hover:border-leaf hover:bg-mist"
                  }`}
                >
                  {l.short}
                </button>
              );
            })}
          </div>
        </div>

        {/* Read-out for the state under the pointer, or the chosen one */}
        <div className="order-3 lg:order-none lg:col-span-4 lg:col-start-1 lg:row-start-2 lg:self-start">
          <div className="rounded-[8px] border border-line p-5">
            <div aria-live="polite" aria-atomic="true">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-[1.0625rem] font-bold text-ink">
                  {state.name}
                  {shown === HOME_STATE && (
                    <span className="ml-2 align-middle text-[0.75rem] font-semibold text-[#b3261e]">
                      Our home state
                    </span>
                  )}
                </p>
                <p className="text-[0.8125rem] text-stone">{state.zone}</p>
              </div>
              <p className="mt-2 text-[2.25rem] font-bold leading-none text-forest">
                {value == null ? "No data" : fmtState(layer, value)}
              </p>
              {rank && layer.worse === "high" && (
                <p className="mt-2 text-[0.875rem] text-stone">
                  {ordinal(rank.rank)} highest of the {rank.of - 1} states and the FCT
                </p>
              )}
            </div>
            {value != null && (
              <DotStrip layer={layer} iso={shown} names={NAMES} />
            )}
            <label htmlFor="state-pick" className="sr-only">
              Choose a state
            </label>
            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4">
              <select
                id="state-pick"
                value={iso}
                onChange={(e) => setIso(e.target.value)}
                className="h-10 min-w-0 flex-1 rounded-md border border-[#c6cdc4] bg-white px-3 text-[0.9375rem] text-ink"
              >
                {BY_NAME.map((s) => (
                  <option key={s.iso} value={s.iso}>
                    {s.name}
                  </option>
                ))}
              </select>
              <Link
                href={`/data/states/${stateByIso(iso)!.slug}`}
                className="inline-flex min-h-10 items-center gap-1.5 text-[0.875rem] font-semibold text-leaf hover:underline"
              >
                {NAMES[iso]} profile{" "}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 lg:col-start-5 lg:row-span-2 lg:row-start-1">
          <figure>
            <div className="relative">
            <div role="group" aria-label="Map view" className="absolute bottom-0 right-0 z-10 flex gap-1">
              {[false, true].map((v) => (
                <button
                  key={String(v)}
                  type="button"
                  aria-pressed={solid === v}
                  disabled={v && no3D}
                  onClick={() => {
                    if (v && !canDraw3D()) return setNo3D(true);
                    setHover(null);
                    setSolid(v);
                  }}
                  className={`inline-flex min-h-10 items-center rounded-full px-4 text-[0.875rem] font-semibold transition-colors disabled:opacity-40 ${
                    solid === v ? "bg-forest text-white" : "border border-leaf/50 bg-white text-leaf hover:border-leaf hover:bg-mist"
                  }`}
                >
                  {v ? "3D" : "Flat"}
                </button>
              ))}
            </div>
            {solid && (
              <div className="mx-auto max-w-[44rem]">
                <Map3D
                  values={layer.v}
                  fill={(i) => scale.color(layer.v[i])}
                  selected={iso}
                  names={NAMES}
                  text={(i) => (layer.v[i] == null ? "No data" : fmtState(layer, layer.v[i]))}
                  label={`Map of Nigeria in 3D: ${layer.title}, ${layer.year}. The taller the state, the higher the figure. The list of states beside it gives the same figures.`}
                  onPick={setIso}
                  onHover={setHover}
                  onFail={() => {
                    setSolid(false);
                    setNo3D(true);
                  }}
                />
              </div>
            )}
            <div className={solid ? "hidden" : ""} onPointerLeave={() => setHover(null)}>
              <StateMap
                fill={(i) => scale.color(layer.v[i])}
                selected={iso}
                label={`Map of Nigeria's states: ${layer.title}, ${layer.year}. ${NAMES[hiIso]} is highest at ${fmtState(layer, hiVal)} and ${NAMES[loIso]} lowest at ${fmtState(layer, loVal)}.`}
                onPick={setIso}
                onHover={(i) => setHover(i)}
                className="mx-auto max-w-[44rem]"
              />
            </div>
            </div>
            <figcaption className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.8125rem] text-stone">
              <span className="font-semibold text-ink">
                {layer.short}, {layer.year}
              </span>
              {scale.legend.map((k) => (
                <span
                  key={k.label}
                  className="inline-flex items-center gap-1.5"
                >
                  <span
                    aria-hidden="true"
                    className="size-3 rounded-[2px]"
                    style={{ background: k.color }}
                  />
                  {k.label}
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-full"
                  style={{ background: PIN }}
                />
                TCoEFS, Jos
              </span>
            </figcaption>
          </figure>
        </div>

        <div className="order-4 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5 lg:order-none lg:col-span-8 lg:col-start-5 lg:row-start-3">
          <p className="text-[0.8125rem] text-stone">
            Source: {SOURCES[layer.source].name}.
          </p>
          <Link
            href="/data#states"
            className="inline-flex h-12 items-center rounded-full bg-leaf px-7 text-[0.9375rem] font-bold text-white transition-colors hover:bg-forest active:scale-[.985]"
          >
            Explore all nine measures
          </Link>
        </div>
      </div>
    </section>
  );
}
