import { SectionHeader } from "@/components/site/ui";
import { SdgMosaic } from "@/components/site/sdg-mosaic";

/** The Sustainable Development Goals mosaic, with the official UN icons. */
export default function GlobalGoals() {
  return (
    <section aria-label="Our work and the Sustainable Development Goals" className="border-t border-line bg-white py-20 sm:py-24">
      <div className="shell">
        <SectionHeader
          eyebrow="The Global Goals"
          title="Our work and the *Sustainable Development Goals*"
          lede="Our research, postgraduate training and enterprise contribute to eight of the 17 Global Goals, led by Goal 2, Zero Hunger."
        />
        <div className="mt-12">
          <SdgMosaic />
        </div>
      </div>
    </section>
  );
}
