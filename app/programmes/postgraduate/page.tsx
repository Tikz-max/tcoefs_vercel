import type { Metadata } from "next";
import { SITE_URL, ldJson, pageMeta } from "@/lib/seo";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import Gallery from "@/components/home/gallery";
import { PageHero } from "@/components/site/page-hero";
import { ButtonLink, Section, SectionHeader } from "@/components/site/ui";
import { CtaPanel, P, Statement } from "@/components/site/blocks";
import { ClusterAccordion } from "@/components/site/cluster-accordion";
import { POSTGRADUATE_CLUSTERS } from "@/lib/content/programmes";

export const metadata: Metadata = pageMeta({
  path: "/programmes/postgraduate",
  title: "MSc Programmes in Food Security, Nigeria",
  description: "MSc programmes in food security and sustainable agriculture at the University of Jos, in four clusters. PhD programmes open once accredited.",
});

const programmesLd = {
  "@context": "https://schema.org",
  "@graph": POSTGRADUATE_CLUSTERS.flatMap((c) =>
    c.programmes
      .filter((p) => p.degrees.includes("MSc"))
      .map((p) => ({
        "@type": "EducationalOccupationalProgram",
        name: `MSc ${p.title}`,
        description: c.focus,
        educationalCredentialAwarded: "MSc",
        url: `${SITE_URL}/programmes/postgraduate`,
        provider: { "@id": `${SITE_URL}/#organization` },
      })),
  ),
};

export default function PostgraduateProgrammesPage() {
  return (
    <>
      <Navbar />
      <main id="main">
        <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(programmesLd)} />
        <PageHero
          crumbs={[
            { label: "Programmes", href: "/programmes" },
            { label: "Postgraduate" },
          ]}
          title="Postgraduate Programmes in Food Security and *Sustainable Agriculture.*"
          lede="Advanced academic pathways aligned with climate resilience, agricultural innovation, and food systems transformation."
          meta={["MSc programmes running", "PhD awaiting accreditation", "Four thematic clusters"]}
          image="/field/farm-to-greenhouse.webp"
          imageAlt="Ridged fields on the Centre's farm leading to its greenhouse"
          imagePosition="center 55%"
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
            <div className="rounded-[8px] bg-forest p-7 text-white sm:p-8">
              <span className="inline-flex items-center gap-2 rounded-full bg-lime px-3 py-1 text-[0.8rem] font-semibold text-ink">
                <span className="size-2 rounded-full bg-forest" /> Running now
              </span>
              <h3 className="mt-5 font-display text-[1.6rem] font-bold tracking-[-0.025em]">Master&apos;s (MSc) programmes</h3>
              <p className="mt-2 text-white/75">Teaching is under way and students are writing their examinations.</p>
            </div>
            <div className="rounded-[8px] border border-dashed border-ink/25 bg-white p-7 sm:p-8">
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
            <ClusterAccordion clusters={POSTGRADUATE_CLUSTERS} />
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
        <Gallery themes={["Laboratory", "Farm"]} title="Where teaching happens" page={8} tone="paper" id="page-gallery" />
      </main>
      <Footer />
    </>
  );
}
