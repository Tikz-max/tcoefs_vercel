import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Presentation } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import Gallery from "@/components/home/gallery";
import { PageHero } from "@/components/site/page-hero";
import { ButtonLink, CheckList, Section, SectionHeader } from "@/components/site/ui";
import { CtaPanel, P, SplitFeature } from "@/components/site/blocks";
import { Reveal } from "@/components/site/motion";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  path: "/programmes/sheep-goat-breeding",
  title: "Sheep and Goat Breeding: Artificial Insemination and Embryo Transfer",
  description:
    "The TETFund Centre of Excellence in Food Security, University of Jos, works with U.S. Livestock Genetics Export and Reproduction Specialty Group on laparoscopic artificial insemination, embryo transfer and breed improvement in sheep and goats in Plateau State, Nigeria.",
  image: "/field/lai-demo.webp",
  keywords: [
    "artificial insemination sheep goats Nigeria",
    "laparoscopic artificial insemination",
    "embryo transfer sheep goats",
    "small ruminant breeding Plateau State",
    "livestock genetics Nigeria",
    "USLGE Nigeria",
    "University of Jos",
  ],
});

const milestones: { date: string; title: string; body: string; href?: string; slides?: string }[] = [
  {
    date: "October 2025",
    title: "U.S. delegation's evaluation mission",
    body: "A week with USLGE and RSG at the Veterinary Teaching Hospital, Plateau L-PRES, local sheep and goat farmers and the National Veterinary Research Institute, Vom.",
    href: "/events/uslge-rsg-mission-2025",
  },
  {
    date: "October 2026",
    title: "Ewes selected for breed improvement",
    body: "Each animal was weighed, blood-sampled and health-checked before quarantine, following research and animal-welfare ethics.",
  },
  {
    date: "2 November 2026",
    title: "Breeding and genetics webinar",
    body: "Reproductive anatomy and physiology, artificial insemination, laparoscopic AI and the Splash technique, and breed selection for Nigeria and Kenya.",
    href: "/events/rsg-webinar",
    slides: "/resources/uslge-africa-2026#part-1",
  },
  {
    date: "4 to 6 November 2026",
    title: "Reproductive biotechnology training",
    body: "Classroom sessions, a pen inspection, farm visits and a demonstration of semen collection and evaluation, to assess readiness for laparoscopic insemination and embryo transfer.",
    href: "/events/lai-et-readiness-training",
  },
  {
    date: "7 December 2026",
    title: "Nutrition, production and grazing management",
    body: "Ewe and doe nutrition, ram and buck management, range management and training rams and bucks for semen collection.",
    href: "/events/uslge-nutrition-range-management-2026",
    slides: "/resources/uslge-africa-2026#part-2",
  },
  {
    date: "14 December 2026",
    title: "Disease and parasite training",
    body: "Disease surveillance, biosecurity and parasite control for sheep and goat flocks.",
    href: "/events/uslge-disease-parasite-training-2026",
    slides: "/resources/uslge-africa-2026#part-3",
  },
];

const partners = [
  "U.S. Livestock Genetics Export (USLGE)",
  "Reproduction Specialty Group (RSG)",
  "Kansas State University",
  "Plateau State Government",
  "Plateau L-PRES",
  "National Veterinary Research Institute (NVRI), Vom",
  "Cochran Fellows (Nigeria Chapter)",
];

export default function SheepGoatBreedingPage() {
  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero
          crumbs={[
            { label: "Research", href: "/programmes/research-innovation" },
            { label: "Sheep and goat breeding" },
          ]}
          title="Sheep and goat breeding with *artificial insemination.*"
          lede="With U.S. Livestock Genetics Export and Reproduction Specialty Group, the Centre is building the skills and the flock for laparoscopic artificial insemination and embryo transfer in sheep and goats in Plateau State."
          meta={["With USLGE and RSG", "Training began November 2026", "Veterinary Teaching Hospital, University of Jos"]}
          image="/field/lai-demo.webp"
          imageAlt="A specialist demonstrating breeding equipment to trainees at the Centre"
          imagePosition="center 35%"
        />

        <Section>
          <SplitFeature
            image="/field/sheep-weighing.webp"
            imageAlt="A ewe being weighed during selection for the breed improvement programme"
            eyebrow="The programme"
            index="01"
            title="Better genetics, *faster.*"
          >
            <P>
              Artificial insemination (AI) carries semen from a selected ram or buck to many more ewes and does than natural
              mating can reach. In laparoscopic AI (LAI), semen is placed directly in the uterus through a small keyhole
              procedure. Embryo transfer (ET) moves embryos from a high-merit female into recipient females.
            </P>
            <P delay={0.08}>
              The Centre&apos;s programme trains veterinarians, technicians, livestock officers and veterinary students in these
              techniques, and is building a selected flock for breed improvement. It is part of the Centre&apos;s livestock research
              and of Livestock Genetics for 2050, a project with Kansas State University and U.S. Livestock Genetics Export.
            </P>
          </SplitFeature>
        </Section>

        <Section tone="mist">
          <SectionHeader eyebrow="Milestones" index="02" title="From evaluation to *training.*" />
          <ol className="mt-12 border-t border-line">
            {milestones.map((m, i) => (
              <Reveal as="li" key={m.title} delay={i * 0.04} className="grid gap-x-10 gap-y-2 border-b border-line py-7 lg:grid-cols-12">
                <p className="text-[0.95rem] font-semibold text-pine lg:col-span-3">{m.date}</p>
                <div className="lg:col-span-8">
                  <h3 className="font-display text-[1.3rem] font-bold tracking-[-0.02em] text-ink">
                    {m.href ? (
                      <Link href={m.href} className="group inline-flex items-center gap-1.5 hover:text-pine">
                        {m.title}
                        <ArrowUpRight aria-hidden="true" className="size-4 transition-transform duration-150 group-hover:-translate-y-px group-hover:translate-x-px" />
                      </Link>
                    ) : (
                      m.title
                    )}
                  </h3>
                  <p className="mt-2 max-w-[62ch] text-stone">{m.body}</p>
                  {m.slides && (
                    <Link
                      href={m.slides}
                      className="mt-3 inline-flex items-center gap-1.5 text-[0.95rem] font-semibold text-pine underline-offset-4 hover:underline"
                    >
                      <Presentation aria-hidden="true" className="size-4" /> View the slides
                    </Link>
                  )}
                </div>
              </Reveal>
            ))}
          </ol>
        </Section>

        <Section>
          <SplitFeature
            reverse
            image="/field/gallery/2026-11-06_lai-et-training-practical_03.webp"
            imageAlt="A trainee examining a sample under a microscope during the reproductive biotechnology training"
            eyebrow="Training"
            index="03"
            title="Hands-on at the *Veterinary Teaching Hospital.*"
          >
            <P>
              From 4 to 6 November 2026, Dr. Hendrik Du Toit of USLGE and RSG led classroom sessions, an animal pen inspection,
              farm visits and a demonstration of semen collection and evaluation at the University of Jos Veterinary Teaching
              Hospital.
            </P>
            <P delay={0.08}>
              Veterinarians, technicians, livestock officers and final-year veterinary students took part, as the first step
              towards laparoscopic insemination and embryo transfer.
            </P>
            <div className="pt-2">
              <ButtonLink href="/events/lai-et-readiness-training" variant="ink">
                Photos and film of the training
              </ButtonLink>
            </div>
          </SplitFeature>
        </Section>

        <Section tone="mist">
          <SectionHeader eyebrow="Partners" index="04" title="Who we work *with.*" />
          <div className="mt-10">
            <CheckList items={partners} columns={2} />
          </div>
        </Section>

        <Section>
          <CtaPanel
            tone="mist"
            eyebrow="Get involved"
            title="Questions about the breeding programme or its training?"
            actions={
              <ButtonLink href="mailto:bawadb@unijos.edu.ng" variant="ink">
                Email Prof. Dauda Bawa
              </ButtonLink>
            }
          >
            <p>
              Veterinarians, researchers, extension officers and farmers can contact the Centre about the programme, upcoming
              training and partnership.
            </p>
          </CtaPanel>
        </Section>
        <Gallery themes={["Livestock"]} title="The programme in photographs" page={8} tone="paper" id="page-gallery" />
      </main>
      <Footer />
    </>
  );
}
