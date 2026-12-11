import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeader } from "@/components/site/ui";
import { StatTiles } from "@/components/data/stat-tiles";
import { getFoodSecurity, latest } from "@/lib/data/food-security";

/** Nigeria's headline food security figures, live from FAO via the World Bank. */
export default async function FoodNumbers() {
  const indicators = await getFoodSecurity();
  const years = indicators.map((i) => latest(i.series.NGA)?.[0]).filter((y): y is number => !!y);
  const newest = years.length ? Math.max(...years) : null;

  return (
    <section aria-label="Food security in numbers" className="bg-mist py-24 sm:py-32">
      <div className="shell">
        <SectionHeader
          eyebrow="Food security in numbers"
          title="Why the work matters"
          lede={`Nigeria beside the world, from the latest estimates of FAO and the World Bank${newest ? ` (to ${newest})` : ""}, refreshed daily. Select a figure to see how it has changed since 2000.`}
        />
        <div className="mt-12">
          <StatTiles indicators={indicators} ids={["SN.ITK.DEFC.ZS", "SN.ITK.MSFI.ZS", "NV.AGR.TOTL.ZS", "SL.AGR.EMPL.ZS"]} />
        </div>
        <Link href="/data" className="mt-8 inline-flex items-center gap-1.5 text-[0.975rem] font-semibold text-pine underline-offset-4 hover:underline">
          Explore all seven measures <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </section>
  );
}
