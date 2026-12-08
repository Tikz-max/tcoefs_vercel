import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CenteredTitle } from "@/components/site/centered-title";
import { StatTiles } from "@/components/data/stat-tiles";
import { getFoodSecurity, latest } from "@/lib/data/food-security";

/** Home: Nigeria's headline food security figures, each opening its chart. */
export default async function FoodNumbers() {
  const indicators = await getFoodSecurity();
  const ng = indicators.find((i) => i.id === "SN.ITK.DEFC.ZS");
  const year = latest(ng?.series.NGA)?.[0];
  return (
    <section aria-labelledby="numbers-title" className="bg-mist py-16 sm:py-20">
      <div className="shell">
        <CenteredTitle id="numbers-title" title="Food security in numbers">
          <p>
            Nigeria beside the world, from the latest estimates of FAO and the World Bank{year ? ` (to ${year})` : ""}. Select a
            figure to see how it has changed since 2000.
          </p>
        </CenteredTitle>
        <div className="mt-10">
          <StatTiles indicators={indicators} ids={["SN.ITK.DEFC.ZS", "SN.ITK.MSFI.ZS", "NV.AGR.TOTL.ZS", "SL.AGR.EMPL.ZS"]} />
        </div>
        <p className="mt-6 text-center">
          <Link href="/data" className="inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-pine hover:underline">
            Explore all seven measures <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </p>
      </div>
    </section>
  );
}
