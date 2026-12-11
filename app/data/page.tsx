import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { ButtonLink, Section, SectionHeader } from "@/components/site/ui";
import { CtaPanel } from "@/components/site/blocks";
import { IndicatorTable } from "@/components/data/indicator-table";
import { IndicatorPanel } from "@/components/data/indicator-panel";
import { anchor, formatValue, getFoodSecurity, latest, longDate } from "@/lib/data/food-security";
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
            <IndicatorTable indicators={indicators} caption="Seven food security indicators for Nigeria, Sub-Saharan Africa and the world" />
          </div>
        </Section>

        <Section tone="mist">
          <SectionHeader eyebrow="Indicators" index="02" title="Each measure, *since 2000.*" lede="Point at or tap a chart to read any year, switch to the table, or download the figures as CSV." />
          <div className="mt-12 space-y-5">
            {indicators.map((ind) => (
              <article key={ind.id} id={anchor(ind.id)} className="scroll-mt-32 rounded-[14px] border border-[#dfe3e0] bg-white p-5 sm:p-8">
                <IndicatorPanel ind={ind} />
              </article>
            ))}
          </div>
          {updated && <p className="mt-6 text-[0.8125rem] text-stone">World Bank data last updated {longDate(updated)}.</p>}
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
