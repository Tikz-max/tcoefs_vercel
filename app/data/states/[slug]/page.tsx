import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { Section, SectionHeader } from "@/components/site/ui";
import { DotStrip, StateMap } from "@/components/data/nigeria-map";
import { Term } from "@/components/site/term";
import {
  BOUNDARIES,
  HOME_STATE,
  SOURCES,
  STATES,
  STATE_LAYERS,
  fmtExact,
  fmtState,
  layerById,
  median,
  rankOf,
  stateBySlug,
} from "@/lib/data/nigeria-states";
import { STATES_CSV_PATH } from "@/lib/data/states-csv";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return STATES.map((s) => ({ slug: s.slug }));
}

const NAMES = Object.fromEntries(STATES.map((s) => [s.iso, s.name]));
const full = (name: string) => (name === "Federal Capital Territory" ? "the Federal Capital Territory" : `${name} State`);

function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const st = stateBySlug(slug);
  if (!st) return {};
  const stunt = layerById("stunting")!;
  const pop = layerById("population")!;
  const title = st.name === "Federal Capital Territory" ? "FCT Abuja Food Security and Nutrition Statistics" : `${st.name} State Food Security and Nutrition Statistics`;
  return pageMeta({
    path: `/data/states/${st.slug}`,
    title,
    description: `${fmtState(stunt, stunt.v[st.iso])} of children under five in ${full(st.name)} are stunted. See wasting, poverty, food inflation and population (${fmtState(pop, pop.v[st.iso])}), ranked by state.`,
    image: null,
    keywords: [`${st.name} stunting`, `${st.name} malnutrition`, `${st.name} food inflation`, `${st.name} poverty`, `${st.name} population`],
  });
}

export default async function StatePage({ params }: Props) {
  const { slug } = await params;
  const st = stateBySlug(slug);
  if (!st) notFound();

  const pct = STATE_LAYERS.filter((l) => l.format !== "count" && l.v[st.iso] != null);
  const stunt = layerById("stunting")!;
  const pop = layerById("population")!;
  const u5 = layerById("under5")!;
  const hunger = layerById("hunger-crisis")!;
  const peers = STATES.filter((s) => s.zone === st.zone);
  const i = STATES.findIndex((s) => s.iso === st.iso);
  const prev = STATES[(i - 1 + STATES.length) % STATES.length];
  const next = STATES[(i + 1) % STATES.length];
  const stuntRank = rankOf(stunt, st.iso)!;
  const stuntPrev = stunt.prev?.v[st.iso];
  const url = `https://www.tcoefs-unijos.org/data/states/${st.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: `Food security and nutrition indicators for ${full(st.name)}, Nigeria`,
    description: `${hunger.v[st.iso] == null ? "" : "People in food crisis (Cadre Harmonisé, October 2026), "}${hunger.v[st.iso] == null ? "C" : "c"}hild stunting, wasting and underweight (NDHS 2023-24 and 2018), multidimensional poverty (global MPI, 2021), food inflation (NBS, November 2026), the cost of a healthy diet (NBS, April 2026) and population (2022 projection) for ${full(st.name)}, with its rank among Nigeria's 36 states and the FCT.`,
    url,
    creator: { "@id": "https://www.tcoefs-unijos.org/#organization" },
    spatialCoverage: { "@type": "Place", name: `${full(st.name)}, Nigeria`, identifier: st.iso },
    variableMeasured: STATE_LAYERS.map((l) => l.title),
    isBasedOn: Object.values(SOURCES).map((s) => s.href),
    isAccessibleForFree: true,
    distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `https://www.tcoefs-unijos.org${STATES_CSV_PATH}` }],
  };

  return (
    <>
      <Navbar />
      <main id="main">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <PageHero
          crumbs={[{ label: "Food security data", href: "/data" }, { label: "States", href: "/data#states" }, { label: st.name }]}
          title={`${st.name} *in numbers.*`}
          lede={`Child nutrition, poverty, food prices and population in ${full(st.name)}, set against the rest of Nigeria's 36 states and the FCT.`}
          meta={[st.zone, `Capital: ${st.capital}`, `${fmtState(pop, pop.v[st.iso])} people (2022 projection)`]}
        />

        <Section tone="white" className="!pt-10 sm:!pt-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6">
              <StateMap
                fill={(iso) => (iso === st.iso ? "#1a5fa8" : peers.some((p) => p.iso === iso) ? "#a7c4e2" : "#e3e7ea")}
                selected={st.iso}
                label={`Map of Nigeria with ${full(st.name)} highlighted and the other states of the ${st.zone} zone shaded.`}
              />
              <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.75rem] text-[#4b535a]">
                <span className="flex items-center gap-1.5"><span aria-hidden="true" className="h-3 w-5 rounded-[1px] bg-[#1a5fa8]" /> {st.name}</span>
                <span className="flex items-center gap-1.5"><span aria-hidden="true" className="h-3 w-5 rounded-[1px] bg-[#a7c4e2]" /> {st.zone}</span>
                <span className="flex items-center gap-1.5"><span aria-hidden="true" className="size-3 rounded-full bg-[#d0312d]" /> The Centre, Jos</span>
              </p>
            </div>
            <div className="lg:col-span-6">
              {st.iso === HOME_STATE && (
                <p className="mb-4 inline-flex items-center gap-1.5 rounded-[3px] bg-[#fbeaea] px-2.5 py-1 text-[0.8125rem] font-semibold text-[#b02824]">
                  <MapPin aria-hidden="true" className="size-4" /> Home of the Centre, at the University of Jos
                </p>
              )}
              <h2 className="text-[1.5rem] font-semibold leading-snug text-ink">
                {fmtState(stunt, stunt.v[st.iso])} of young children in {full(st.name)} are stunted.
              </h2>
              <p className="mt-3 text-[1rem] leading-relaxed text-stone">
                That is the {ordinal(stuntRank.rank)} highest rate of the 37, against a median state of {fmtState(stunt, median(Object.values(stunt.v)))}
                {stuntPrev != null && (
                  <>
                    . In 2018 it was {fmtState(stunt, stuntPrev)}, so the rate has {stunt.v[st.iso] > stuntPrev ? "risen" : "fallen"} by{" "}
                    {Math.abs(stunt.v[st.iso] - stuntPrev).toFixed(1)} points
                  </>
                )}
                . The state is home to about {fmtState(u5, u5.v[st.iso])} children under five.
              </p>
              <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[4px] border border-[#dde1e4] bg-[#dde1e4]">
                {[hunger.v[st.iso] != null ? "hunger-crisis" : "underweight", "wasting", "mpi", "food-inflation"].map((id) => {
                  const l = layerById(id)!;
                  const r = rankOf(l, st.iso)!;
                  return (
                    <div key={id} className="bg-white p-4">
                      <dt className="text-[0.75rem] font-semibold text-[#5c656d]">
                        {l.short} <span className="font-normal">({l.year})</span>
                      </dt>
                      <dd className="mt-1 font-display text-[1.75rem] font-bold leading-none tabular-nums text-ink">{fmtState(l, l.v[st.iso])}</dd>
                      <dd className="mt-1.5 text-[0.75rem] text-[#5c656d]">{ordinal(r.rank)} highest of {r.of}</dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          </div>
        </Section>

        <Section tone="mist">
          <SectionHeader eyebrow="How it compares" index="01" title={`${st.name} against *every state.*`} lede="Each line holds every state with a figure, from lowest to highest. The blue dot is this state and the dashed line the median." />
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {pct.map((l) => {
              const r = rankOf(l, st.iso)!;
              const p = l.prev?.v[st.iso];
              return (
                <article key={l.id} className="rounded-[6px] border border-[#dde1e4] bg-white p-5">
                  <h3 className="text-[0.9375rem] font-semibold leading-snug text-ink">
                    <Term id={l.id}>{l.title}</Term>
                  </h3>
                  <p className="mt-0.5 text-[0.75rem] text-[#5c656d]">
                    {l.year} · {SOURCES[l.source].name}
                  </p>
                  <p className="mt-3 flex items-baseline gap-2">
                    <span className="font-display text-[2rem] font-bold leading-none tabular-nums text-ink">{fmtState(l, l.v[st.iso])}</span>
                    <span className="text-[0.8125rem] text-[#4b535a]">{ordinal(r.rank)} of {r.of}</span>
                  </p>
                  {p != null && (
                    <p className="mt-1 text-[0.8125rem] text-[#4b535a]">
                      {l.prev!.year}: {fmtState(l, p)}
                    </p>
                  )}
                  {l.next?.v[st.iso] != null && (
                    <p className="mt-1 text-[0.8125rem] text-[#4b535a]">
                      Projected for {l.next.year}: {fmtState(l, l.next.v[st.iso])}
                    </p>
                  )}
                  <DotStrip layer={l} iso={st.iso} names={NAMES} />
                  <p className="mt-3 text-[0.8125rem] leading-relaxed text-[#4b535a]">{l.what}</p>
                </article>
              );
            })}
          </div>
        </Section>

        <Section tone="white">
          <SectionHeader eyebrow="The neighbours" index="02" title={`The ${st.zone} *zone.*`} lede={`${full(st.name)} beside the other states of its geopolitical zone.`} />
          <div className="mt-8 overflow-x-auto rounded-[4px] border border-[#dde1e4]">
            <table className="w-full min-w-[40rem] border-collapse text-[0.875rem]">
              <caption className="sr-only">Figures for the states of the {st.zone} zone</caption>
              <thead className="bg-[#f3f5f7]">
                <tr>
                  <th scope="col" className="border-b border-[#dde1e4] px-3 py-2.5 text-left font-semibold">State</th>
                  {[...pct, pop].map((l) => (
                    <th key={l.id} scope="col" className="border-b border-[#dde1e4] px-3 py-2.5 text-right font-semibold">
                      {l.short}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {peers.map((p) => (
                  <tr key={p.iso} className={`border-b border-[#eef0f2] ${p.iso === st.iso ? "bg-[#eaf1f9] font-semibold" : ""}`}>
                    <th scope="row" className="px-3 py-2 text-left">
                      {p.iso === st.iso ? (
                        p.name
                      ) : (
                        <Link href={`/data/states/${p.slug}`} className="font-semibold text-[#1a5fa8] underline-offset-2 hover:underline">
                          {p.name}
                        </Link>
                      )}
                    </th>
                    {[...pct, pop].map((l) => (
                      <td key={l.id} className="whitespace-nowrap px-3 py-2 text-right tabular-nums">
                        {l.v[p.iso] == null ? "–" : fmtExact(l, l.v[p.iso])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-[1.125rem] font-semibold text-ink">Sources</h2>
              <ul className="mt-3 space-y-2.5 text-[0.875rem] leading-relaxed text-stone">
                {Object.values(SOURCES).map((s) => (
                  <li key={s.name}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-pine underline-offset-4 hover:underline">
                      {s.name}
                    </a>
                    . {s.cite} {s.licence}
                  </li>
                ))}
                <li>
                  {BOUNDARIES.cite} Licensed {BOUNDARIES.licence}.
                </li>
              </ul>
              <p className="mt-4 text-[0.8125rem] leading-relaxed text-[#5c656d]">
                Survey figures are estimates with a margin of error. To cite this page: TETFund Centre of Excellence in Food Security, University of Jos,
                &ldquo;{st.name} in numbers&rdquo;, {url}, with the original source above.
              </p>
            </div>
            <nav aria-label="More states" className="lg:col-span-4 lg:col-start-9">
              <Link href="/data#states" className="inline-flex min-h-11 items-center gap-2 font-semibold text-pine hover:underline">
                <ArrowLeft aria-hidden="true" className="size-4" /> The map of all states
              </Link>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Link href={`/data/states/${prev.slug}`} className="rounded-[4px] border border-[#dde1e4] p-3 text-[0.875rem] hover:border-[#1a5fa8]">
                  <span className="block text-[0.75rem] text-[#5c656d]">Previous</span>
                  <span className="font-semibold text-ink">{prev.name}</span>
                </Link>
                <Link href={`/data/states/${next.slug}`} className="rounded-[4px] border border-[#dde1e4] p-3 text-right text-[0.875rem] hover:border-[#1a5fa8]">
                  <span className="block text-[0.75rem] text-[#5c656d]">Next</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-ink">
                    {next.name} <ArrowRight aria-hidden="true" className="size-3.5" />
                  </span>
                </Link>
              </div>
            </nav>
          </div>
        </Section>
      </main>
      <Footer />
    </>
  );
}
