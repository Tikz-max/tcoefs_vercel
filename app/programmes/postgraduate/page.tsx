import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import Gallery from "@/components/home/gallery";
import { PageHero } from "@/components/site/page-hero";
import { ButtonLink, Section, SectionHeader } from "@/components/site/ui";
import { CtaPanel, P, SplitFeature, Statement } from "@/components/site/blocks";
import {
  ClusterAccordion,
  type Cluster,
} from "@/components/site/cluster-accordion";

export const metadata: Metadata = {
  title: "Postgraduate Programmes",
  description:
    "Postgraduate programmes in food security and sustainable agriculture. Master's (MSc) programmes are running; PhD programmes will open once accredited.",
};

const clusters: Cluster[] = [
  {
    id: "cluster-1",
    number: "01",
    name: "Environment, Disaster Risk Management and Gender",
    focus:
      "Addressing climate change, disaster resilience, and inclusive agricultural development.",
    programmes: [
      {
        title: "Climate Change & Sustainable Food Security",
        degrees: ["PGD", "MSc", "PhD"],
      },
      {
        title: "Disaster Risk Management in Agriculture & Food Security",
        degrees: ["PGD", "MSc", "PhD"],
      },
      {
        title: "Gender, Agriculture & Rural Development",
        degrees: ["PGD", "MSc", "PhD"],
      },
    ],
  },
  {
    id: "cluster-2",
    number: "02",
    name: "Agricultural Economics, Extension, Innovation and Communication",
    focus:
      "Strengthening agribusiness systems, market innovation, policy analysis, and agricultural communication.",
    programmes: [
      {
        title: "Agricultural Economics & Food Systems Innovation",
        degrees: ["MSc", "PhD"],
      },
      { title: "MBA: Agribusiness", degrees: ["MBA"] },
      {
        title: "Agricultural Communication Innovations",
        degrees: ["PGD", "MSc", "PhD"],
      },
    ],
  },
  {
    id: "cluster-3",
    number: "03",
    name: "Livestock Production and Animal Health",
    focus:
      "Advancing livestock productivity, climate resilience, and animal health systems.",
    programmes: [
      {
        title: "Livestock Science & Climate Resilience",
        degrees: ["PGD", "MSc", "PhD"],
      },
      {
        title: "Livestock Production & Animal Health",
        degrees: ["PGD", "MSc", "PhD"],
      },
    ],
  },
  {
    id: "cluster-4",
    number: "04",
    name: "Crop and Biotechnology",
    focus:
      "Enhancing crop protection, seed systems, and biotechnology-driven agricultural productivity.",
    programmes: [
      { title: "Crop Protection", degrees: ["PGD", "MSc", "PhD"] },
      { title: "Seed Science & Technology", degrees: ["PGD", "MSc", "PhD"] },
    ],
  },
];

export default function PostgraduateProgrammesPage() {
  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero
          crumbs={[
            { label: "Programmes", href: "/programmes" },
            { label: "Postgraduate" },
          ]}
          title="Postgraduate Programmes in Food Security and *Sustainable Agriculture.*"
          lede="Advanced academic pathways aligned with climate resilience, agricultural innovation, and food systems transformation."
          meta={["MSc programmes running", "PhD awaiting accreditation", "Four thematic clusters"]}
          image="/field/dairy-visit.webp"
          imageAlt="TCoEFS students in the milking parlour during the dairy study visit"
          imagePosition="center 35%"
        />

        <Section>
          <SectionHeader
            eyebrow="Overview"
            index="01"
            title="A comprehensive academic *framework.*"
          />
          <div className="prose-body mt-12 grid gap-x-12 gap-y-6 text-stone lg:grid-cols-12">
            <P className="lg:col-span-5">
              The TETFund Centre of Excellence in Food Security has developed a
              comprehensive suite of postgraduate programmes aligned with
              national priorities and TETFund thematic expectations.
            </P>
            <div className="lg:col-span-5 lg:col-start-8">
              <P delay={0.08}>
                Master&apos;s (MSc) programmes are running, with students now
                taking their examinations. PhD programmes have been developed
                and will open for admission once accreditation is complete.
              </P>
            </div>
          </div>
        </Section>

        <section className="bg-paper pb-4">
          <div className="shell grid gap-4 sm:grid-cols-2">
            <div className="rounded-[24px] bg-forest p-7 text-white sm:p-8">
              <span className="inline-flex items-center gap-2 rounded-full bg-lime px-3 py-1 text-[0.8rem] font-semibold text-ink">
                <span className="size-2 rounded-full bg-forest" /> Running now
              </span>
              <h3 className="mt-5 font-display text-[1.6rem] font-bold tracking-[-0.025em]">Master&apos;s (MSc) programmes</h3>
              <p className="mt-2 text-white/75">Teaching is under way and students are writing their examinations.</p>
            </div>
            <div className="rounded-[24px] border border-dashed border-ink/25 bg-white p-7 sm:p-8">
              <span className="inline-flex items-center gap-2 rounded-full bg-mist px-3 py-1 text-[0.8rem] font-semibold text-stone">
                <span className="size-2 rounded-full bg-stone/50" /> Awaiting accreditation
              </span>
              <h3 className="mt-5 font-display text-[1.6rem] font-bold tracking-[-0.025em] text-ink">PhD programmes</h3>
              <p className="mt-2 text-stone">Developed and ready; admissions will open once accreditation is granted.</p>
            </div>
          </div>
        </section>

        <Section tone="mist">
          <SectionHeader
            eyebrow="Programme structure"
            index="02"
            title="Four thematic *clusters.*"
            lede="Programmes are organised across four interdisciplinary clusters. PhD options, shown with a dashed outline, open once accredited."
          />
          <div className="mt-12">
            <ClusterAccordion clusters={clusters} />
          </div>
        </Section>

        <Section tone="forest" className="grain">
          <div className="mx-auto max-w-5xl">
            <Statement tone="dark" className="!text-[clamp(1.75rem,3.4vw,3rem)]">
              Interdisciplinary research integration, enterprise alignment, and climate-smart innovation form the foundation of all postgraduate programmes at TCoEFS.
            </Statement>
          </div>
        </Section>

        <Section>
          <CtaPanel
            tone="mist"
            eyebrow="Admissions"
            title="Considering postgraduate study with the Centre?"
            actions={
              <ButtonLink href="/contact" variant="ink">
                Contact the Centre
              </ButtonLink>
            }
          >
            <p>
              Prospective applicants are encouraged to contact the Centre for
              updates on programme rollout timelines, admission procedures, and
              detailed curriculum information.
            </p>
          </CtaPanel>
        </Section>
        <Section tone="mist">
          <SplitFeature
            image="/field/dairy-visit.webp"
            imageAlt="TCoEFS students beside the cows in the Arla Dano milking parlour"
            secondaryImage="/field/gallery/2026-11-11_arla-dano-study-visit_04.webp"
            secondaryAlt="Students in front of a farm tractor at the Dairy Village"
            eyebrow="Learning beyond the classroom"
            title="Three days inside a working dairy"
            badge={{ value: "3 days", label: "Arla Dano Dairy Village, Kaduna" }}
          >
            <P>
              In October 2026 two staff and six students from the Faculties of Agriculture and
              Veterinary Medicine spent three days at Arla Dano&apos;s Dairy Village in Damau,
              Kaduna State, following a commercial dairy value chain end to end.
            </P>
            <P delay={0.05}>
              They saw herd management and controlled breeding, feed production and ration
              formulation, mechanised milking, cold-chain management and on-site yoghurt
              processing, and came back with lessons for teaching and research at the Centre.
            </P>
          </SplitFeature>
        </Section>

        <Gallery themes={["Students", "Laboratory"]} title="Student life" page={8} tone="paper" id="page-gallery" />
      </main>
      <Footer />
    </>
  );
}
