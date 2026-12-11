import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SectionHeader } from "@/components/site/ui";
import { IndicatorTable } from "@/components/data/indicator-table";
import { getFoodSecurity, longDate } from "@/lib/data/food-security";

/** Nigeria's headline food security indicators, live from the World Bank's open data. */
export default async function FoodNumbers() {
  const indicators = await getFoodSecurity();
  const updated = indicators.map((i) => i.updated).filter(Boolean).sort().pop();

  return (
    <section aria-label="Food security in numbers" className="bg-mist py-24 sm:py-32">
      <div className="shell">
        <SectionHeader
          eyebrow="Food security in numbers"
          title="Why the work matters"
          lede="Nigeria's latest figures and their trend since 2000, from the World Bank's World Development Indicators. Select an indicator for the full series, a map of every country and the data."
        />
        <div className="mt-12">
          <IndicatorTable
            indicators={indicators}
            ids={["SN.ITK.DEFC.ZS", "SN.ITK.MSFI.ZS", "NV.AGR.TOTL.ZS", "SL.AGR.EMPL.ZS"]}
            caption="Food security indicators for Nigeria, Sub-Saharan Africa and the world"
          />
        </div>
        <div className="mt-5 flex flex-col gap-4 text-[0.8125rem] text-stone md:flex-row md:items-start md:justify-between">
          <p className="max-w-2xl leading-relaxed">
            Source: World Bank, World Development Indicators, from FAO, ILO and national accounts data
            {updated ? `. Last updated ${longDate(updated)}` : ""}. License: CC BY-4.0.
          </p>
          <div className="flex shrink-0 flex-wrap gap-x-6 gap-y-2 text-[0.9375rem] font-semibold">
            <Link href="/data" className="inline-flex items-center gap-1.5 text-pine underline-offset-4 hover:underline">
              Explore all seven indicators <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <a
              href="https://data.worldbank.org/country/nigeria"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-pine underline-offset-4 hover:underline"
            >
              Nigeria on data.worldbank.org <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
