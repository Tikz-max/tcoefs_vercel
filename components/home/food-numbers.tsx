import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Term } from "@/components/site/term";
import { anchor, getFoodSecurity, latest, type Indicator } from "@/lib/data/food-security";

const pct = (v: number) => `${Number.isInteger(v) ? v : v.toFixed(1)}%`;
const round = (v: number) => `${Math.round(v)}%`;

type Card = { id: string; label: string; rule: string; value: string; text: ReactNode; source: string };

function cards(ind: Indicator[]): Card[] {
  const get = (id: string) => ind.find((i) => i.id === id);
  const out: Card[] = [];

  const hunger = get("SN.ITK.DEFC.ZS");
  const hN = latest(hunger?.series.NGA);
  const hW = latest(hunger?.series.WLD);
  if (hunger && hN) {
    out.push({
      id: hunger.id,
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

/**
 * Three headline figures for Nigeria, live from the World Bank's open data,
 * as cards in the manner of "Data for development" on worldbank.org. The
 * full indicators, charts and map are on /data.
 */
export default async function FoodNumbers({ children }: { children?: ReactNode }) {
  const indicators = await getFoodSecurity();
  const list = cards(indicators);

  return (
    <section aria-labelledby="numbers-title" className="bg-white py-20 sm:py-24">
      <div className="shell">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <h2 id="numbers-title" className="display display-lg text-forest">
            Food security in Nigeria
          </h2>
          <p className="mt-5 text-[1.0625rem] leading-relaxed text-stone">
            Why the work matters: Nigeria&apos;s latest figures beside Africa&apos;s and the world&apos;s, live from the World Bank&apos;s open data.
          </p>
          <Link href="/data" className="link-rule mt-6 inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-leaf">
            All {indicators.length} indicators <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        <ul className="grid gap-4 md:grid-cols-3 lg:col-span-8 lg:self-start">
          {list.map((c) => (
            <li key={c.id} className="flex flex-col rounded-[6px] bg-mist p-6 sm:p-7">
              <p className="eyebrow text-stone">{c.label}</p>
              <span aria-hidden="true" className={`mt-2 block h-[3px] w-10 ${c.rule}`} />
              <p className="mt-7 font-display text-[clamp(2.75rem,4.2vw,3.5rem)] font-semibold leading-none tracking-[-0.01em] text-forest">{c.value}</p>
              <p className="mt-4 flex-1 text-[1rem] leading-relaxed text-ink [&_strong]:font-bold">{c.text}</p>
              <div className="mt-7 flex items-center justify-between gap-3 border-t border-ink/10 pt-4">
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
      {children}
      </div>
    </section>
  );
}
