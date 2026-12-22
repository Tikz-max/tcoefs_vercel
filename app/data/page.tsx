import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { ButtonLink, Section, SectionHeader } from "@/components/site/ui";
import { CtaPanel } from "@/components/site/blocks";
import { IndicatorExplorer } from "@/components/data/indicator-explorer";
import { StateExplorer } from "@/components/data/state-explorer";
import { BOUNDARIES, SOURCES, STATES, STATE_LAYERS } from "@/lib/data/nigeria-states";
import Link from "next/link";
import { formatValue, getFoodSecurity, latest, longDate } from "@/lib/data/food-security";
import { STATES_CSV_PATH } from "@/lib/data/states-csv";
import { SITE_URL, ldJson, pageMeta } from "@/lib/seo";

export const revalidate = 86400;

export const metadata: Metadata = pageMeta({
  path: "/data",
  title: "Nigeria Food Security Statistics by State",
  description: "Child stunting, wasting, poverty and food inflation in Nigeria's 36 states and the FCT on one map, with hunger and farming figures beside the world's.",
  image: "/field/planting-2026-rows.webp",
  keywords: ["Nigeria food security statistics", "stunting by state Nigeria", "Nigeria states map malnutrition", "food inflation by state Nigeria", "undernourishment Nigeria", "food insecurity Nigeria", "FAO data Nigeria", "cereal yield Nigeria"],
});

export default async function DataPage() {
  const indicators = await getFoodSecurity();
  const years = indicators.map((i) => latest(i.series.NGA)?.[0]).filter((y): y is number => !!y);
  const newest = Math.max(...years);
  const oldest = Math.min(...indicators.flatMap((i) => (i.series.NGA ?? []).map((p) => p[0])));
  const v = (id: string, area: "NGA" | "WLD" = "NGA") => {
    const ind = indicators.find((i) => i.id === id);
    const pt = latest(ind?.series[area]);
    return pt ? formatValue(pt[1], ind!.format) : null;
  };
  const pou = v("SN.ITK.DEFC.ZS");
  const pouW = v("SN.ITK.DEFC.ZS", "WLD");
  const ag = v("NV.AGR.TOTL.ZS");
  const jobs = v("SL.AGR.EMPL.ZS");
  const updated = indicators.map((i) => i.updated).filter(Boolean).sort().pop();
  const headline =
    pou && pouW && ag && jobs
      ? `${pou}% of Nigerians are undernourished, against ${pouW}% worldwide. Agriculture makes up ${ag}% of the economy and ${jobs}% of all jobs.`
      : "Nigeria's figures on hunger, food insecurity and farming, beside the world's.";

  const datasetJsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "Food security indicators for Nigeria, Sub-Saharan Africa and the world",
    description:
      `Undernourishment, food insecurity, food production, cereal yield, agriculture's share of GDP and agricultural employment, from ${oldest} where available to the latest year, compiled from World Bank open data (FAO, ILO and national accounts).`,
    url: "https://www.tcoefs-unijos.org/data",
    creator: { "@id": "https://www.tcoefs-unijos.org/#organization" },
    isBasedOn: "https://data.worldbank.org",
    spatialCoverage: ["Nigeria", "Sub-Saharan Africa", "World"],
    temporalCoverage: `${oldest}/${newest}`,
    license: "https://creativecommons.org/licenses/by/4.0/",
    variableMeasured: indicators.map((i) => i.title),
  };

  const statesJsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "Food security and nutrition in Nigeria's 36 states and the FCT",
    description:
      "Child stunting, wasting and underweight (NDHS 2023-24), multidimensional poverty (global MPI), food inflation (NBS) and population for each of Nigeria's 36 states and the Federal Capital Territory, compiled in one table by TCoEFS, University of Jos.",
    url: `${SITE_URL}/data`,
    creator: { "@id": `${SITE_URL}/#organization` },
    isAccessibleForFree: true,
    spatialCoverage: { "@type": "Place", name: "Nigeria" },
    variableMeasured: STATE_LAYERS.map((l) => l.title),
    isBasedOn: Object.values(SOURCES).map((x) => x.href),
    distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${SITE_URL}${STATES_CSV_PATH}` }],
  };

  return (
    <>
      <Navbar />
      <main id="main">
        <script type="application/ld+json" dangerouslySetInnerHTML={ldJson([datasetJsonLd, statesJsonLd])} />
        <PageHero
          crumbs={[{ label: "Research", href: "/programmes/research-innovation" }, { label: "Food security data" }]}
          title="Food security in *numbers.*"
          lede="How Nigeria's 36 states and the FCT compare on child nutrition, poverty and food prices, and how Nigeria compares with Sub-Saharan Africa and the world on hunger, food production and farming."
          meta={["36 states and the FCT mapped", `World figures to ${newest}`, "Sources: NDHS, OPHI, NBS, FAO, World Bank"]}
          image="/field/planting-2026-rows.webp"
          imageAlt="Rows of young crops on the Centre's research farm"
          imagePosition="center 60%"
        />

        <Section tone="mist">
          <SectionHeader eyebrow="The headline" index="01" title="Where Nigeria *stands.*" lede={headline} />
          <p className="mt-6 max-w-2xl text-[0.9375rem] leading-relaxed text-stone">
            Select an indicator to see its full series. Compare Nigeria with Sub-Saharan Africa and the world, set the years,
            switch to bars, a map of every country or a table, and download the figures.
          </p>
          <div className="mt-10">
            <IndicatorExplorer indicators={indicators} />
          </div>
          {updated && <p className="mt-6 text-[0.8125rem] text-stone">World Bank data last updated {longDate(updated)}.</p>}
        </Section>


        <Section id="states" tone="white">
          <SectionHeader
            eyebrow="Nigeria by state"
            index="02"
            title="Every state, *mapped.*"
            lede="Child nutrition, poverty, food prices and population for all 36 states and the Federal Capital Territory. Pick a measure, then tap a state, rank them or open the full table."
          />
          <div className="mt-10">
            <StateExplorer />
          </div>
          <nav aria-label="State profiles" className="mt-8">
            <h3 className="text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[#5c656d]">State profiles</h3>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[0.875rem]">
              {STATES.map((st) => (
                <li key={st.iso}>
                  <Link href={`/data/states/${st.slug}`} className="text-pine underline-offset-4 hover:underline">
                    {st.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Section>

        <Section>
          <div className="grid gap-x-12 gap-y-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionHeader eyebrow="About these figures" index="03" title="Where the numbers *come from.*" className="lg:!grid-cols-1" />
            </div>
            <div className="prose-body space-y-5 text-stone lg:col-span-6 lg:col-start-7">
              <p>
                The figures come from the World Bank&apos;s open data service, which republishes the estimates of the Food and
                Agriculture Organization of the United Nations (FAO), the International Labour Organization and national statistics
                offices. This page checks for new figures once a day.
              </p>
              <p>
                Most of these measures are published once a year, and hunger and food insecurity are three-year averages, so the
                latest year shown is usually one or two years behind the calendar.
              </p>
              <p>
                Data: World Bank, World Development Indicators, licensed CC BY 4.0. Explore further at{" "}
                <a className="font-semibold text-pine underline-offset-4 hover:underline" href="https://data.worldbank.org/country/nigeria" target="_blank" rel="noopener noreferrer">
                  data.worldbank.org
                </a>{" "}
                and{" "}
                <a className="font-semibold text-pine underline-offset-4 hover:underline" href="https://www.fao.org/faostat/en/" target="_blank" rel="noopener noreferrer">
                  FAOSTAT
                </a>
                .
              </p>
              <p>
                The state figures come from surveys that cover every state. Child nutrition: {SOURCES.ndhs.name} ({SOURCES.ndhs.cite}).
                Poverty: {SOURCES.mpi.name} ({SOURCES.mpi.cite}). Food inflation: {SOURCES.nbs.name}, {SOURCES.nbs.cite} Population:{" "}
                {SOURCES.pop.name} ({SOURCES.pop.cite}, {SOURCES.pop.licence.split(",")[0]}). {BOUNDARIES.cite} Licensed {BOUNDARIES.licence}.
              </p>
              <p>
                Survey figures are estimates with a margin of error, and smaller states have wider margins. NBS warns that state inflation rates
                rest on different price weights, so read differences between states with care.
              </p>
            </div>
          </div>
        </Section>

        <Section tone="paper" className="!pt-0">
          <CtaPanel
            eyebrow="Our response"
            title="Research, training and enterprise aimed at these numbers."
            actions={
              <ButtonLink href="/programmes/research-innovation" variant="ink">
                See our research
              </ButtonLink>
            }
          >
            <p>
              The Centre works on the farm, in the laboratory and in the classroom to raise yields, improve livestock and train the
              people who will close these gaps.
            </p>
          </CtaPanel>
        </Section>
      </main>
      <Footer />
    </>
  );
}
