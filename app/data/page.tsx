import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { ButtonLink, Section, SectionHeader } from "@/components/site/ui";
import { CtaPanel } from "@/components/site/blocks";
import { StatTiles } from "@/components/data/stat-tiles";
import { LineChart } from "@/components/data/line-chart";
import { AREAS, formatValue, getFoodSecurity, latest, suffix } from "@/lib/data/food-security";
import { pageMeta } from "@/lib/seo";

export const revalidate = 86400;

export const metadata: Metadata = pageMeta({
  path: "/data",
  title: "Food Security in Numbers: Nigeria, Africa and the World",
  description:
    "Nigeria's food security statistics compared with Sub-Saharan Africa and the world: undernourishment, food insecurity, food production, cereal yield and agriculture's share of the economy, from FAO and World Bank open data.",
  image: "/field/planting-2026-rows.webp",
  keywords: ["Nigeria food security statistics", "undernourishment Nigeria", "food insecurity Nigeria", "FAO data Nigeria", "cereal yield Nigeria"],
});

export default async function DataPage() {
  const indicators = await getFoodSecurity();
  const years = indicators.map((i) => latest(i.series.NGA)?.[0]).filter((y): y is number => !!y);
  const newest = Math.max(...years);
  const v = (id: string, area: "NGA" | "WLD" = "NGA") => {
    const ind = indicators.find((i) => i.id === id);
    const pt = latest(ind?.series[area]);
    return pt ? formatValue(pt[1], ind!.format) : null;
  };
  const pou = v("SN.ITK.DEFC.ZS");
  const pouW = v("SN.ITK.DEFC.ZS", "WLD");
  const ag = v("NV.AGR.TOTL.ZS");
  const jobs = v("SL.AGR.EMPL.ZS");
  const headline =
    pou && pouW && ag && jobs
      ? `${pou}% of Nigerians are undernourished, against ${pouW}% worldwide. Agriculture makes up ${ag}% of the economy and ${jobs}% of all jobs.`
      : "Nigeria's figures on hunger, food insecurity and farming, beside the world's.";

  const datasetJsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "Food security indicators for Nigeria, Sub-Saharan Africa and the world",
    description:
      "Undernourishment, food insecurity, food production, cereal yield, agriculture's share of GDP and agricultural employment, 2000 to the latest year, compiled from World Bank open data (FAO, ILO and national accounts).",
    url: "https://www.tcoefs-unijos.org/data",
    creator: { "@id": "https://www.tcoefs-unijos.org/#organization" },
    isBasedOn: "https://data.worldbank.org",
    spatialCoverage: ["Nigeria", "Sub-Saharan Africa", "World"],
    temporalCoverage: `2000/${newest}`,
    license: "https://creativecommons.org/licenses/by/4.0/",
    variableMeasured: indicators.map((i) => i.title),
  };

  return (
    <>
      <Navbar />
      <main id="main">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetJsonLd) }} />
        <PageHero
          crumbs={[{ label: "Research", href: "/programmes/research-innovation" }, { label: "Food security data" }]}
          title="Food security in *numbers.*"
          lede="How Nigeria compares with Sub-Saharan Africa and the world on hunger, food production and farming, from the open data of FAO and the World Bank."
          meta={[`Figures to ${newest}`, "Refreshed daily from the World Bank", "Sources: FAO, ILO, World Bank"]}
          image="/field/planting-2026-rows.webp"
          imageAlt="Rows of young crops on the Centre's research farm"
          imagePosition="center 60%"
        />

        <Section>
          <SectionHeader
            eyebrow="The headline"
            index="01"
            title="Where Nigeria *stands.*"
            lede={headline}
          />
          <div className="mt-12">
            <StatTiles indicators={indicators} ids={["SN.ITK.DEFC.ZS", "SN.ITK.MSFI.ZS", "NV.AGR.TOTL.ZS", "SL.AGR.EMPL.ZS"]} />
          </div>
        </Section>

        <Section tone="mist">
          <SectionHeader eyebrow="Over time" index="02" title="Seven measures, *since 2000.*" lede="Point at or tap a chart to read any year, or open its table." />
          <div className="mt-12 grid gap-5 lg:grid-cols-2">
            {indicators.map((ind) => {
              const ng = latest(ind.series.NGA);
              const series = AREAS.filter((a) => ind.series[a.key]?.length).map((a) => ({ ...a, points: ind.series[a.key]! }));
              return (
                <article key={ind.id} id={ind.id.toLowerCase().replace(/\./g, "-")} className="flex scroll-mt-32 flex-col rounded-[24px] bg-white p-6 ring-1 ring-black/[0.06] sm:p-8">
                  <div className="flex items-start justify-between gap-6">
                    <div>
                      <h3 className="font-display text-[1.375rem] font-bold tracking-[-0.02em] text-ink">{ind.title}</h3>
                      <p className="mt-1 max-w-[46ch] text-[0.9rem] text-stone">{ind.what}</p>
                    </div>
                    {ng && (
                      <div className="shrink-0 text-right">
                        <p className="font-display text-[2.25rem] font-bold leading-none tracking-[-0.03em] text-forest tabular-nums">
                          {formatValue(ng[1], ind.format)}
                          <span className="text-[0.6em]">{suffix(ind.format)}</span>
                        </p>
                        <p className="mt-1 text-[0.78rem] text-stone">Nigeria, {ng[0]}</p>
                      </div>
                    )}
                  </div>
                  <div className="mt-6">
                    <LineChart series={series} format={ind.format} unit={ind.unit} title={ind.title} zeroBased={ind.format !== "index"} />
                  </div>
                  <p className="mt-auto border-t border-line pt-4 text-[0.78rem] text-stone">
                    {ind.unit}. Source: {ind.source}.{ind.note ? ` ${ind.note}` : ""}
                  </p>
                </article>
              );
            })}
          </div>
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
