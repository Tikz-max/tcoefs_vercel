import { Section, SectionHeader } from "@/components/site/ui";
import { SdgMosaic } from "@/components/site/sdg-mosaic";

/** The Sustainable Development Goals the Centre contributes to. */
export default function GlobalGoals({ tone = "mist" }: { tone?: "mist" | "paper" }) {
  return (
    <Section tone={tone}>
      <SectionHeader
        eyebrow="Sustainable Development Goals"
        title="Our work and the *global goals.*"
        lede="Ending hunger sits at the centre of the 2030 Agenda. Choose a goal to see how the Centre contributes to it."
      />
      <div className="mt-12">
        <SdgMosaic />
      </div>
    </Section>
  );
}
