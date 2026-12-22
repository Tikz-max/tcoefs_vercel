import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { ButtonLink, Section, SectionHeader } from "@/components/site/ui";
import { CtaPanel } from "@/components/site/blocks";
import { IndicatorExplorer } from "@/components/data/indicator-explorer";
import { StateExplorer } from "@/components/data/state-explorer";
import { StateTools } from "@/components/data/state-tools";
import { Hundred } from "@/components/data/hundred";
import { PriceTracker } from "@/components/data/price-tracker";
import { DietCost } from "@/components/data/diet-cost";
import { MarketPrices } from "@/components/data/market-prices";
import { HungerNow } from "@/components/data/hunger-now";
import { BOUNDARIES, HUNGER_TREND_HREF, MARKET_HREF, NATIONAL_FOOD_INFLATION, SOURCES, STATES, STATE_LAYERS } from "@/lib/data/nigeria-states";
import Link from "next/link";
import { formatValue, getDietCost, getFoodSecurity, latest, longDate } from "@/lib/data/food-security";
import { getFoodPrices } from "@/lib/data/food-prices";
import { FPI_PAGE, monthName } from "@/lib/data/food-format";
import { STATES_CSV_PATH } from "@/lib/data/states-csv";
import { SITE_URL, ldJson, pageMeta } from "@/lib/seo";

export const revalidate = 86400;

export const metadata: Metadata = pageMeta({
  path: "/data",
  title: "Nigeria Food Security Statistics by State",
  description: "Hunger, stunting, poverty and food inflation in Nigeria's 36 states and the FCT on a 3D map, with world food prices and the cost of a healthy diet.",
  image: "/field/planting-2026-rows.webp",
  keywords: ["Nigeria food security statistics", "stunting by state Nigeria", "Nigeria states map malnutrition", "food inflation by state Nigeria", "undernourishment Nigeria", "food insecurity Nigeria", "FAO data Nigeria", "cereal yield Nigeria", "cost of a healthy diet Nigeria", "FAO food price index"],
});

const JUMP: [string, string][] = [
  ["#states", "State map"],
  ["#explore", "Compare and quiz"],
  ["#hundred", "100 people"],
  ["#prices", "Food prices"],
  ["#indicators", "Nigeria and the world"],
  ["#sources", "Sources and APIs"],
];

export default async function DataPage() {
  const [indicators, prices, diet] = await Promise.all([getFoodSecurity(), getFoodPrices(), getDietCost()]);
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
  const layerYear = (id: string) => STATE_LAYERS.find((l) => l.id === id)!.year;
  const on = (iso: string) => (iso ? `Updated ${longDate(iso)}` : "");
  const feeds: { name: string; gives: string; latest: string; page: string; api?: string; apiName?: string }[] = [
    {
      name: "World Bank, World Development Indicators",
      gives: "Hunger, child nutrition, farming and economic figures for Nigeria, Sub-Saharan Africa, the world and every country",
      latest: on(updated ?? ""),
      page: "https://data.worldbank.org/country/nigeria",
      api: "https://api.worldbank.org/v2/country/NGA;SSF;WLD/indicator/SN.ITK.DEFC.ZS?format=json&per_page=200",
    },
    {
      name: "FAO and World Bank, Food Prices for Nutrition",
      gives: "What a healthy diet costs, and how many people cannot afford one",
      latest: on(diet.updated),
      page: "https://www.worldbank.org/en/programs/icp/brief/foodpricesfornutrition",
      api: "https://api.worldbank.org/v2/sources/88/country/NGA/series/CoHD_LCU/time/all/data?format=json&per_page=800",
    },
    {
      name: "FAO Food Price Index",
      gives: "World prices of cereals, vegetable oils, meat, dairy and sugar, every month since 1990",
      latest: monthName(prices.rows.at(-1)![0]),
      page: FPI_PAGE,
      api: "https://www.fao.org/media/docs/worldfoodsituationlibraries/wfs-library/food_price_indices_data.csv",
      apiName: "Data file",
    },
    { name: "Cadre Harmonisé, CILSS/AGRHYMET", gives: "People in food crisis in 26 states and the FCT, now and projected", latest: layerYear("hunger-crisis"), page: SOURCES.ch.href, api: HUNGER_TREND_HREF, apiName: "Data files" },
    { name: "Nigeria Demographic and Health Survey", gives: "Stunting, wasting and underweight in each state, with 2018 for comparison", latest: layerYear("stunting"), page: SOURCES.ndhs.href, api: "https://api.dhsprogram.com/" },
    { name: "Global Multidimensional Poverty Index, OPHI and UNDP", gives: "Poverty in each state", latest: layerYear("mpi"), page: SOURCES.mpi.href },
    { name: "National Bureau of Statistics, inflation", gives: "Food inflation in each state", latest: layerYear("food-inflation"), page: SOURCES.nbs.href },
    { name: "National Bureau of Statistics, healthy diet", gives: "What a healthy diet costs in each state", latest: layerYear("diet-cost"), page: SOURCES.diet.href },
    { name: "National Bureau of Statistics, food prices", gives: "Market prices of 41 foods in each zone", latest: "May 2026", page: MARKET_HREF },
    { name: "UNFPA and National Population Commission", gives: "Population and children under five in each state", latest: layerYear("population"), page: SOURCES.pop.href },
    { name: "This page's state table", gives: "All the state measures in one file, free to reuse with credit to the sources", latest: "", page: `${SITE_URL}/data#states`, api: STATES_CSV_PATH, apiName: "CSV" },
  ];
  const headline =
    pou && pouW && ag && jobs
      ? `${pou}% of Nigerians are undernourished, against ${pouW}% worldwide. Agriculture makes up ${ag}% of the economy and ${jobs}% of all jobs.`
      : "Nigeria's figures on hunger, food insecurity and farming, beside the world's.";

  const datasetJsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "Food security indicators for Nigeria, Sub-Saharan Africa and the world",
    description:
      `${indicators.length} indicators of hunger, diet, child nutrition, farming and prices, from ${oldest} where available to the latest year, compiled from World Bank open data (FAO, UNICEF, WHO, ILO, IMF and national accounts).`,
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
      "People in food crisis (Cadre Harmonisé, October 2026), child stunting, wasting and underweight (NDHS 2023-24), multidimensional poverty (global MPI), food inflation (NBS) and population for each of Nigeria's 36 states and the Federal Capital Territory, compiled in one table by TCoEFS, University of Jos.",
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
          lede="Turn the map, compare states, follow food prices month by month and see how Nigeria stands beside Sub-Saharan Africa and the world."
          meta={["36 states and the FCT mapped", `Food prices to ${monthName(prices.rows.at(-1)![0])}`, `National figures to ${newest}`]}
          image="/field/planting-2026-rows.webp"
          imageAlt="Rows of young crops on the Centre's research farm"
          imagePosition="center 60%"
        />

        <nav aria-label="On this page" className="border-b border-line bg-white">
          <ul className="shell flex gap-x-7 overflow-x-auto text-[0.9375rem] font-semibold">
            {JUMP.map(([href, name]) => (
              <li key={href}>
                <a href={href} className="flex min-h-14 items-center whitespace-nowrap text-pine underline-offset-[6px] hover:underline">
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <Section id="states" tone="white">
          <SectionHeader
            eyebrow="Nigeria by state"
            index="01"
            title="Every state, *mapped.*"
            lede="Hunger, child nutrition, poverty, food prices and population, state by state. The taller and darker the state, the higher the figure. Pick a measure, then tap a state."
          />
          <div className="mt-10">
            <StateExplorer />
          </div>
          <HungerNow />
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

        <Section id="explore" tone="mist">
          <SectionHeader
            eyebrow="Explore the states"
            index="02"
            title="Compare the *states.*"
            lede="Set two states side by side, see which measures rise and fall together, or find out how well you know the country."
          />
          <div className="mt-10">
            <StateTools />
          </div>
        </Section>

        <Section id="hundred" tone="white">
          <SectionHeader
            eyebrow="Behind the percentages"
            index="03"
            title="If Nigeria were *100 people.*"
            lede="Choose a question to see how many of every hundred it touches, then compare with the rest of Africa and the world."
          />
          <div className="mt-10">
            <Hundred indicators={indicators} />
          </div>
        </Section>

        <Section id="prices" tone="mist">
          <SectionHeader
            eyebrow="Food prices"
            index="04"
            title="What food *costs now.*"
            lede={`Food prices in Nigeria rose ${NATIONAL_FOOD_INFLATION.rate}% in the year to ${NATIONAL_FOOD_INFLATION.month}. See what foods sell for, what a healthy diet costs, and how world prices are moving.`}
          />
          <div className="mt-10 space-y-6">
            <MarketPrices />
            {diet.points.length > 0 && <DietCost points={diet.points} cannot={latest(indicators.find((i) => i.id === "CoHD_headcount")?.series.NGA)} />}
            <PriceTracker rows={prices.rows} />
          </div>
        </Section>

        <Section id="indicators" tone="white">
          <SectionHeader eyebrow="Nigeria and the world" index="05" title="Where Nigeria *stands.*" lede={headline} />
          <p className="mt-6 max-w-2xl text-[0.9375rem] leading-relaxed text-stone">
            Choose a subject, then an indicator to see its full series. Compare Nigeria with Sub-Saharan Africa and the world, set the years,
            switch to bars, a map of every country or a table, and download the figures.
          </p>
          <div className="mt-10">
            <IndicatorExplorer indicators={indicators} />
          </div>
        </Section>

        <Section id="sources" tone="mist">
          <SectionHeader
            eyebrow="About these figures"
            index="06"
            title="Where the numbers *come from.*"
            lede="Every figure is published by the organisation named here. This page asks the live services for new figures once a day, and shows the last saved copy if one cannot be reached."
          />
          <div className="mt-10 overflow-hidden rounded-[6px] border border-[#dde1e4] bg-white">
            <table className="block w-full text-left text-[0.875rem] md:table">
              <caption className="sr-only">Data sources and their links</caption>
              <thead className="hidden border-b border-[#dde1e4] text-[0.8125rem] text-[#3b434a] md:table-header-group">
                <tr>
                  <th scope="col" className="px-6 py-3.5 font-semibold md:w-[30%]">Source</th>
                  <th scope="col" className="px-4 py-3.5 font-semibold">What it gives</th>
                  <th scope="col" className="px-4 py-3.5 font-semibold md:w-[17%]">Latest</th>
                  <th scope="col" className="px-6 py-3.5 font-semibold md:w-[16%]">Links</th>
                </tr>
              </thead>
              <tbody className="block md:table-row-group">
                {feeds.map((f) => (
                  <tr key={f.name} className="block border-t border-[#eceef0] px-5 py-4 align-top first:border-t-0 md:table-row">
                    <th scope="row" className="block font-semibold leading-snug text-ink md:table-cell md:px-6 md:py-4">{f.name}</th>
                    <td className="block pt-1 leading-relaxed text-[#3b434a] md:table-cell md:px-4 md:py-4">{f.gives}</td>
                    <td className="block pt-1 text-[#3b434a] md:table-cell md:px-4 md:py-4">{f.latest}</td>
                    <td className="block pt-1 md:table-cell md:px-6 md:py-4">
                      <span className="flex gap-5 font-semibold text-[#1a5fa8]">
                        <a href={f.page} target="_blank" rel="noopener noreferrer" aria-label={`${f.name}: source`} className="inline-flex min-h-8 items-center underline-offset-4 hover:underline">Source</a>
                        {f.api && (
                          <a href={f.api} target={f.api.startsWith("/") ? undefined : "_blank"} rel="noopener noreferrer" aria-label={`${f.name}: ${f.apiName ?? "API"}`} className="inline-flex min-h-8 items-center underline-offset-4 hover:underline">
                            {f.apiName ?? "API"}
                          </a>
                        )}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="prose-body mt-8 grid gap-x-12 gap-y-5 text-stone lg:grid-cols-2">
            <p>
              Most national measures come out once a year, and hunger and food insecurity are three-year averages, so the latest year
              shown is usually one or two behind the calendar. Hunger by state is assessed twice a year; child nutrition and poverty come from surveys run every few years.
            </p>
            <p>
              Survey figures are estimates with a margin of error, and smaller states have wider margins. NBS warns that state inflation rates
              rest on different price weights, so read differences between states with care.
            </p>
            <p className="text-[0.875rem] lg:col-span-2">
              Hunger now: {SOURCES.ch.name}. {SOURCES.ch.cite} Child nutrition: {SOURCES.ndhs.name} ({SOURCES.ndhs.cite}). Poverty: {SOURCES.mpi.name} ({SOURCES.mpi.cite}). Food inflation:{" "}
              {SOURCES.nbs.name}, {SOURCES.nbs.cite} Population: {SOURCES.pop.name} ({SOURCES.pop.cite}, {SOURCES.pop.licence.split(",")[0]}).{" "}
              {BOUNDARIES.cite} Licensed {BOUNDARIES.licence}. World Bank data are licensed CC BY 4.0.
            </p>
          </div>
        </Section>

        <Section tone="paper">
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
