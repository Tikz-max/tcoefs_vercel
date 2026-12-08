import { CenteredTitle } from "@/components/site/centered-title";
import { SdgMosaic } from "@/components/site/sdg-mosaic";

/** The Sustainable Development Goals mosaic, after fao.org's "FAO and the SDGs". */
export default function GlobalGoals() {
  return (
    <section aria-labelledby="sdg-title" className="bg-white py-16 sm:py-20">
      <div className="shell">
        <CenteredTitle id="sdg-title" title="Our work and the Sustainable Development Goals">
          <p>
            The Centre supports Nigeria&apos;s progress towards the 2030 Agenda through research, postgraduate training and enterprise for
            food security.
          </p>
        </CenteredTitle>
        <div className="mt-10">
          <SdgMosaic />
        </div>
      </div>
    </section>
  );
}
