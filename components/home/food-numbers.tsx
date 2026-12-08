import { ButtonLink, Section, SectionHeader } from "@/components/site/ui";
import { HeadlineStats } from "@/components/data/headline-stats";
import { getFoodSecurity, latest } from "@/lib/data/food-security";

/** Home page band: Nigeria's headline food security figures beside the world's. */
export default async function FoodNumbers() {
  const indicators = await getFoodSecurity();
  const year = latest(indicators[0]?.series.NGA)?.[0];
  return (
    <Section tone="paper">
      <SectionHeader
        eyebrow="Food security in numbers"
        title="Why our work *matters.*"
        lede={`Nigeria's latest figures from FAO and the World Bank${year ? `, to ${year}` : ""}, beside the world's. They update on this page as new estimates are published.`}
        aside={
          <div className="mt-6">
            <ButtonLink href="/data" variant="ink">
              Explore the data
            </ButtonLink>
          </div>
        }
      />
      <div className="mt-12">
        <HeadlineStats indicators={indicators} ids={["SN.ITK.DEFC.ZS", "SN.ITK.MSFI.ZS", "NV.AGR.TOTL.ZS", "SL.AGR.EMPL.ZS"]} />
      </div>
    </Section>
  );
}
