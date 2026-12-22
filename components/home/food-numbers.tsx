import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { CapsTitle } from "@/components/site/ui";
import { Term } from "@/components/site/term";
import { anchor, getFoodSecurity, latest, type Indicator } from "@/lib/data/food-security";

const pct = (v: number) => `${Number.isInteger(v) ? v : v.toFixed(1)}%`;
const round = (v: number) => `${Math.round(v)}%`;

type Card = { indicator: Indicator; colour: string; id: string; label: string; rule: string; value: string; text: ReactNode; source: string };

function cards(ind: Indicator[]): Card[] {
  const get = (id: string) => ind.find((i) => i.id === id);
  const out: Card[] = [];

  const hunger = get("SN.ITK.DEFC.ZS");
  const hN = latest(hunger?.series.NGA);
  const hW = latest(hunger?.series.WLD);
  if (hunger && hN) {
    out.push({
      id: hunger.id,
      indicator: hunger,
      colour: "#0a6b3e",
      label: "Hunger",
      rule: "bg-pine",
      value: pct(hN[1]),
      text: (
        <>
          of Nigeria&apos;s people were{" "}
          <strong>
            <Term id="undernourishment">undernourished</Term>
          </strong>{" "}
          in {hN[0]}
          {hW ? (
            <>
              , against <strong>{pct(hW[1])}</strong> worldwide
            </>
          ) : null}
          .
        </>
      ),
      source: hunger.source,
    });
  }

  const access = get("SN.ITK.MSFI.ZS");
  const aN = latest(access?.series.NGA);
  const aW = latest(access?.series.WLD);
  if (access && aN) {
    out.push({
      id: access.id,
      indicator: access,
      colour: "#a8780f",
      label: "Food access",
      rule: "bg-wheat",
      value: pct(aN[1]),
      text: (
        <>
          of Nigerians faced{" "}
          <strong>
            <Term id="food-insecurity">moderate or severe food insecurity</Term>
          </strong>{" "}
          in {aN[0]}
          {aW ? (
            <>
              , against <strong>{round(aW[1])}</strong> worldwide
            </>
          ) : null}
          .
        </>
      ),
      source: access.source,
    });
  }

  const jobs = get("SL.AGR.EMPL.ZS");
  const jN = latest(jobs?.series.NGA);
  const gdp = latest(get("NV.AGR.TOTL.ZS")?.series.NGA);
  if (jobs && jN) {
    out.push({
      id: jobs.id,
      indicator: jobs,
      colour: "#1a5fa8",
      label: "Livelihoods",
      rule: "bg-[#1a5fa8]",
      value: round(jN[1]),
      text: (
        <>
          of Nigeria&apos;s workers are <strong>employed in agriculture</strong>
          {gdp ? (
            <>
              , which produces <strong>{round(gdp[1])} of GDP</strong>
            </>
          ) : null}{" "}
          ({jN[0]}).
        </>
      ),
      source: jobs.source,
    });
  }
  return out;
}

/** The figure's own history: Nigeria's line beside the world's, from zero. */
function Trend({ indicator, colour }: { indicator: Indicator; colour: string }) {
  const ng = indicator.series.NGA ?? [];
  const world = indicator.series.WLD ?? [];
  if (ng.length < 2) return null;
  const from = ng[0][0];
  const to = ng[ng.length - 1][0];
  const wd = world.filter(([y]) => y >= from && y <= to);
  const max = Math.max(...ng.map((p) => p[1]), ...wd.map((p) => p[1]));
  const path = (s: [number, number][]) => s.map(([y, v], i) => `${i ? "L" : "M"}${(((y - from) / (to - from)) * 200).toFixed(1)},${(66 - (v / max) * 60).toFixed(1)}`).join("");
  return (
    <figure className="mt-auto pt-7">
      <svg
        viewBox="0 0 200 68"
        preserveAspectRatio="none"
        role="img"
        aria-label={`${indicator.title} in Nigeria, ${from} to ${to}: from ${pct(ng[0][1])} to ${pct(ng[ng.length - 1][1])}${wd.length > 1 ? `. World: from ${pct(wd[0][1])} to ${pct(wd[wd.length - 1][1])}` : ""}.`}
        className="block h-20 w-full overflow-visible"
      >
        <path d={`${path(ng)}L200,66L0,66Z`} fill={colour} opacity={0.08} />
        <line x1="0" x2="200" y1="66" y2="66" stroke="#d9e0dc" vectorEffect="non-scaling-stroke" />
        {wd.length > 1 && <path d={path(wd)} fill="none" stroke="#8a9690" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />}
        <path d={path(ng)} fill="none" stroke={colour} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[0.8125rem] text-stone">
        <span>
          {from} to {to}
        </span>
        <span className="flex gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-[3px] w-3.5 rounded-full" style={{ background: colour }} /> Nigeria
          </span>
          {wd.length > 1 && (
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="h-[2px] w-3.5 rounded-full bg-[#8a9690]" /> World
            </span>
          )}
        </span>
      </figcaption>
    </figure>
  );
}

/**
 * Three headline figures for Nigeria, live from the World Bank's open data,
 * as cards in the manner of "Data for development" on worldbank.org. The
 * full indicators, charts and map are on /data.
 */
export default async function FoodNumbers() {
  const indicators = await getFoodSecurity();
  const list = cards(indicators);

  return (
    <section aria-labelledby="numbers-title" className="bg-mist py-20 sm:py-24">
      <div className="shell grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <h2 id="numbers-title" className="display title-caps display-lg text-forest">
            <CapsTitle text="Food security *in numbers*" />
          </h2>
          <p className="mt-5 text-[1.0625rem] leading-relaxed text-stone">
            Why the work matters: Nigeria&apos;s latest figures beside Africa&apos;s and the world&apos;s, live from the World Bank&apos;s open data.
          </p>
          <Link
            href="/data"
            className="mt-7 inline-flex h-12 items-center rounded-full bg-leaf px-8 text-[0.9375rem] font-bold text-white transition-colors hover:bg-forest active:scale-[.985]"
          >
            See more data
          </Link>
          <p className="mt-9 text-[0.9375rem] font-bold text-ink">Explore by indicator</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {indicators.map((i) => (
              <li key={i.id}>
                <Link
                  href={`/data#${anchor(i.id)}`}
                  className="inline-flex min-h-9 items-center rounded-full border border-leaf/60 bg-white px-3.5 text-[0.8125rem] font-semibold text-leaf transition-colors hover:border-leaf hover:bg-leaf hover:text-white"
                >
                  {i.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <ul className="grid gap-4 md:grid-cols-3 lg:col-span-8 lg:self-start">
          {list.map((c) => (
            <li key={c.id} className="flex flex-col rounded-[8px] bg-white p-6 shadow-[0_1px_2px_rgba(11,42,28,0.06)] sm:p-7">
              <p className="eyebrow text-stone">{c.label}</p>
              <span aria-hidden="true" className={`mt-2 block h-[3px] w-10 ${c.rule}`} />
              <p className="mt-7 text-[clamp(2.75rem,4.2vw,3.5rem)] font-bold leading-none tracking-[-0.01em] text-forest">{c.value}</p>
              <p className="mt-4 text-[1rem] leading-relaxed text-ink [&_strong]:font-bold">{c.text}</p>
              <Trend indicator={c.indicator} colour={c.colour} />
              <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
                <p className="text-[0.8125rem] text-stone">
                  Source: <span className="font-semibold">{c.source}</span>
                </p>
                <Link
                  href={`/data#${anchor(c.id)}`}
                  aria-label={`Explore the ${c.label.toLowerCase()} data`}
                  className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-leaf transition-colors hover:border-leaf hover:bg-leaf hover:text-white"
                >
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
