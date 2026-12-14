import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import {
  Beef,
  Leaf,
  Package,
  TrendingUp,
  UserCheck,
  Wheat,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/ui";
import { P, SplitFeature } from "@/components/site/blocks";
import Faq from "@/components/home/faq";
import GlobalGoals from "@/components/home/global-goals";

export const metadata: Metadata = pageMeta({
  path: "/about",
  title: "About the Centre",
  description:
    "The TETFund Centre of Excellence in Food Security (TCoEFS) at the University of Jos, Nigeria: its mandate, vision, mission, focus areas and progress in research, postgraduate training and enterprise for food security.",
});

const mandates = [
  "Interdisciplinary research in food security and sustainable agriculture",
  "Postgraduate programmes matched to national priorities",
  "Meeting TETFund's performance targets as an institution",
  "Training and extension services for farmers",
  "Demonstration enterprises that help sustain the Centre",
  "Partnerships for research, training and innovation",
];

const focusAreas = [
  {
    icon: Leaf,
    title: "Climate-smart agriculture",
    description:
      "Farming that holds up as the climate shifts: water-efficient practices, agroforestry and careful management of land.",
  },
  {
    icon: Beef,
    title: "Livestock production and animal health",
    description:
      "Pasture, animal health, breeding and the livestock value chain, for better yields and rural incomes.",
  },
  {
    icon: Wheat,
    title: "Crop systems, seed science and biotechnology",
    description:
      "Crop protection, seed systems and biotechnology for higher and steadier harvests.",
  },
  {
    icon: TrendingUp,
    title: "Agricultural economics and food systems",
    description:
      "Agribusiness, markets and policy analysis along food value chains.",
  },
  {
    icon: Package,
    title: "Post-harvest systems and value addition",
    description:
      "Storage, processing, preservation and cold chains, to cut losses after harvest and add value to produce.",
  },
  {
    icon: UserCheck,
    title: "Gender, extension and inclusive food systems",
    description:
      "Extension built around farmers, programmes that answer to gender, and work with communities.",
  },
];

const facts = [
  { term: "Scientific team", detail: "More than 20 members" },
  { term: "Research farmland", detail: "4 hectares" },
  { term: "Postgraduate study", detail: "MSc programmes running; PhD awaiting accreditation" },
  { term: "Partners", detail: "More than 10 in research and training" },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero
          crumbs={[{ label: "About" }]}
          title="About the Centre"
          lede="Research, postgraduate training and enterprise for food security, at the University of Jos."
          image="/field/planting-2026-team.webp"
          imageAlt="The planting team at work on the research farm"
          imagePosition="center 45%"
        />

        {/* Who we are */}
        <Section>
          <div className="grid gap-x-12 gap-y-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="display display-lg text-forest">Who we are</h2>
              <div className="prose-body mt-8 space-y-6 text-stone">
                <P>
                  The TETFund Centre of Excellence in Food Security (TCoEFS) is
                  a research and training centre at the University of Jos. It
                  works on food security in Nigeria and across Africa, and
                  trains the scientists who will carry that work on.
                </P>
                <P delay={0.05}>
                  The Centre was set up under the Tertiary Education Trust Fund
                  (TETFund), and is measured against TETFund&apos;s targets for
                  research, postgraduate education and enterprise.
                </P>
                <P delay={0.1}>
                  Its work covers six fields: climate-smart agriculture;
                  livestock and animal health; crops, seed and biotechnology;
                  agricultural economics; post-harvest handling and processing;
                  and gender and extension.
                </P>
              </div>
            </div>
            <div className="lg:col-span-4 lg:col-start-9">
              <h3 className="text-[1rem] font-semibold text-ink">The Centre at a glance</h3>
              <dl className="mt-4 border-b border-line">
                {facts.map((f) => (
                  <div key={f.term} className="border-t border-line py-4">
                    <dt className="text-[0.875rem] text-stone">{f.term}</dt>
                    <dd className="mt-1 font-display text-[1.25rem] font-semibold leading-snug text-forest">{f.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="mt-16 grid gap-6 lg:grid-cols-2">
            <article className="flex h-full flex-col rounded-[6px] bg-forest p-8 text-white sm:p-10">
              <h3 className="text-[1rem] font-semibold text-lime">Our vision</h3>
              <p className="display display-md mt-5">
                To be a Centre of Excellence for training and applied
                research that enhances household food security and improves
                livelihoods in Nigeria and Africa.
              </p>
            </article>
            <article className="flex h-full flex-col rounded-[6px] bg-mist p-8 sm:p-10">
              <h3 className="text-[1rem] font-semibold text-pine">Our mission</h3>
              <p className="display display-md mt-5 text-ink">
                To enhance access by all people to safe and nutritious food
                needed to maintain a healthy and active life, ensuring they
                are not at risk of losing such access.
              </p>
            </article>
          </div>
        </Section>

        {/* Mandate */}
        <Section tone="mist">
          <div className="grid gap-x-12 gap-y-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="display display-lg text-forest">What the Centre is asked to do</h2>
            </div>
            <ul className="border-b border-line lg:col-span-6 lg:col-start-7">
              {mandates.map((m) => (
                <li key={m} className="border-t border-line py-4 text-[1.0625rem] leading-snug text-ink">
                  {m}
                </li>
              ))}
            </ul>
          </div>
        </Section>

        {/* Focus areas */}
        <Section>
          <h2 className="display display-lg text-forest">Six focus areas</h2>
          <ul className="mt-10 grid gap-x-12 sm:grid-cols-2">
            {focusAreas.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex gap-4 border-t border-line py-6">
                <Icon aria-hidden="true" className="mt-1 size-5 shrink-0 text-pine" />
                <div>
                  <h3 className="font-display text-[1.25rem] font-semibold leading-snug text-forest">{title}</h3>
                  <p className="mt-2 text-[1rem] leading-relaxed text-stone">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        {/* Approach */}
        <Section tone="forest" className="overflow-hidden">
          <SplitFeature
            tone="dark"
            title="How we work"
            image="/ENTERPRISE_and_DEMONSTRATION/greenhouse-1-opt.webp"
            imageAlt="The Centre's greenhouse complex at the University of Jos"
            secondaryImage="/ENTERPRISE_and_DEMONSTRATION/farm-land-opt.webp"
            secondaryAlt="Research and demonstration farmland"
            aspect="aspect-[4/3] lg:aspect-[5/6]"
          >
            <P>
              The Centre joins research, postgraduate teaching, enterprise and
              fieldwork. Trials in the laboratory and greenhouses move on to
              the demonstration farm, and the farm&apos;s enterprises show in
              practice what the research finds.
            </P>
            <P delay={0.05}>
              Progress is tracked against TETFund&apos;s Disbursement-Linked
              Indicators, the targets on which the Centre&apos;s funding depends.
            </P>
          </SplitFeature>
        </Section>

        <GlobalGoals />

        <Faq />
      </main>
      <Footer />
    </>
  );
}
