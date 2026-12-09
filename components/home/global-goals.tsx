import { SectionHeader } from "@/components/site/ui";
import { SdgMosaic } from "@/components/site/sdg-mosaic";

/** The Sustainable Development Goals mosaic, with the official UN icons. */
export default function GlobalGoals() {
  return (
    <section aria-label="Our work and the Sustainable Development Goals" className="bg-white py-24 sm:py-32">
      <div className="shell">
        <SectionHeader
          eyebrow="The Global Goals"
          title="Our work and the Sustainable Development Goals"
          lede="The Centre supports Nigeria's progress towards the 2030 Agenda through research, postgraduate training and enterprise for food security."
        />
        <div className="mt-12">
          <SdgMosaic />
        </div>
      </div>
    </section>
  );
}
