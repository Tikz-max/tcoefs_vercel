import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDownToLine, ArrowRight, CalendarDays, Layers, PlayCircle } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { ButtonLink, Section, SectionHeader } from "@/components/site/ui";
import { CtaPanel } from "@/components/site/blocks";
import { SlideViewer } from "@/components/site/slide-viewer";
import { getEvent } from "@/lib/content/events-server";
import {
  SLIDE_SERIES,
  deckPdf,
  thumbSrc,
  totalSessions,
  totalSlides,
  type SlideDeck,
  type SlideSeries,
} from "@/lib/content/training-slides";
import { SITE_URL, pageMeta } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return SLIDE_SERIES.map((s) => ({ series: s.slug }));
}

const find = (slug: string) => SLIDE_SERIES.find((s) => s.slug === slug);

const longDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export async function generateMetadata({ params }: { params: Promise<{ series: string }> }): Promise<Metadata> {
  const s = find((await params).series);
  if (!s) return {};
  const d = s.decks[0];
  return pageMeta({
    path: `/resources/${s.slug}`,
    title: `${s.title}: slides`,
    description: `Free slides from ${s.decks.length} online trainings by USLGE and RSG: reproduction and artificial insemination, breed selection, nutrition and grazing, disease, biosecurity and parasite control in sheep and goats.`,
    image: thumbSrc(s, d, d.cover).replace("/thumbs/", "/slides/"),
    keywords: [
      "sheep and goat training slides",
      "USLGE Africa 2026",
      "Reproduction Specialty Group",
      "artificial insemination sheep goats",
      "small ruminant parasite control",
      "FAMACHA",
      "biosecurity sheep goats Nigeria",
    ],
  });
}

async function DeckActions({ series, deck }: { series: SlideSeries; deck: SlideDeck }) {
  const event = await getEvent(deck.event);
  return (
    <div className="flex flex-wrap gap-3">
      <ButtonLink href={deckPdf(series, deck)} download>
        <span className="inline-flex items-center gap-2">
          <ArrowDownToLine aria-hidden="true" className="size-4" /> Download PDF
          <span className="font-normal opacity-80">{deck.sizeMb} MB</span>
        </span>
      </ButtonLink>
      {event && (
        <ButtonLink href={`/events/${event.slug}`} variant="outline-dark">
          <span className="inline-flex items-center gap-2">
            {event.video ? <PlayCircle aria-hidden="true" className="size-4" /> : <CalendarDays aria-hidden="true" className="size-4" />}
            {event.video ? "Watch the recording" : "About the session"}
          </span>
        </ButtonLink>
      )}
    </div>
  );
}

export default async function SlideSeriesPage({ params }: { params: Promise<{ series: string }> }) {
  const series = find((await params).series);
  if (!series) notFound();

  const ld = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: series.title,
    description: series.summary,
    isAccessibleForFree: true,
    inLanguage: "en",
    provider: { "@type": "Organization", name: "U.S. Livestock Genetics Export (USLGE)" },
    hasPart: series.decks.map((d) => ({
      "@type": "PresentationDigitalDocument",
      name: `Part ${d.part}: ${d.title}`,
      dateCreated: d.date,
      encodingFormat: "application/pdf",
      url: `${SITE_URL}${deckPdf(series, d)}`,
    })),
    publisher: { "@type": "Organization", name: "TETFund Centre of Excellence in Food Security, University of Jos", url: SITE_URL },
  };

  return (
    <>
      <Navbar />
      <main id="main">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
        <PageHero
          crumbs={[{ label: "Resources", href: "/resources" }, { label: "Training slides" }]}
          title="Sheep and goat training *slides.*"
          lede="Slides from the online training series by U.S. Livestock Genetics Export (USLGE) and Reproduction Specialty Group (RSG): reproduction and artificial insemination, breed selection, nutrition and grazing, disease, biosecurity and parasite control. Page through them here or download the PDFs."
          image="/field/gallery/2026-12-07_uslge-nutrition-training_01.webp"
          imageAlt="Participants following the USLGE nutrition and grazing training together at the University of Jos"
          imagePosition="center 40%"
          meta={["USLGE and RSG", "Africa 2026", "Free to view and download"]}
        >
          <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-6 border-t border-white/25 pt-6">
            {[
              { label: "Parts", value: series.decks.length },
              { label: "Sessions", value: totalSessions(series) },
              { label: "Slides", value: totalSlides(series) },
            ].map(({ label, value }) => (
              <div key={label}>
                <dd className="display text-[2.25rem] leading-none text-lime">{value}</dd>
                <dt className="mt-2 text-[0.875rem] text-white/80">{label}</dt>
              </div>
            ))}
          </dl>
        </PageHero>

        {/* The three parts at a glance */}
        <Section tone="white" className="!pb-12 sm:!pb-16 lg:!pb-20">
          <SectionHeader
            eyebrow="In this series"
            index="01"
            title={`${series.decks.length} parts, *one programme.*`}
            lede="Each part is the deck from one live session. Page through the slides here, or download the PDF to keep or print."
          />
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {series.decks.map((d) => (
              <li key={d.id}>
                <Link href={`#${d.id}`} className="group block h-full overflow-hidden rounded-[8px] border border-line bg-white transition-shadow hover:shadow-[0_8px_30px_rgb(8_23_15/0.10)]">
                  <span className="relative block aspect-video overflow-hidden bg-mist">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumbSrc(series, d, d.cover).replace("/thumbs/", "/slides/")}
                      alt=""
                      width={1280}
                      height={720}
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="absolute bottom-4 left-4 rounded-full bg-forest px-3 py-1 text-[0.8rem] font-semibold text-white">Part {d.part}</span>
                  </span>
                  <span className="block p-6">
                    <span className="text-[0.85rem] font-semibold text-pine">{longDate(d.date)}</span>
                    <span className="mt-2 block font-display text-[1.2rem] font-bold leading-snug tracking-[-0.015em] text-ink group-hover:text-pine">{d.title}</span>
                    <span className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.85rem] text-stone">
                      <span className="inline-flex items-center gap-1.5"><Layers aria-hidden="true" className="size-3.5" /> {d.sessions.length} sessions</span>
                      <span>{d.slides} slides</span>
                      <span>PDF, {d.sizeMb} MB</span>
                    </span>
                    <span className="mt-5 inline-flex items-center gap-2 text-[0.9rem] font-semibold text-pine">
                      View slides <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        {/* One viewer per part */}
        {series.decks.map((d, i) => (
          <section key={d.id} id={d.id} className={`scroll-mt-24 py-16 sm:py-20 ${i % 2 === 0 ? "bg-mist" : "bg-white"}`}>
            <div className="shell">
              <div className="grid gap-x-12 gap-y-6 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-7">
                  <p className="eyebrow text-pine">
                    Part {d.part} · {longDate(d.date)}
                  </p>
                  <h2 className="display display-md mt-3 text-forest">{d.title}</h2>
                  <p className="mt-4 max-w-2xl text-[1.05rem] leading-relaxed text-stone">{d.summary}</p>
                </div>
                <div className="lg:col-span-5 lg:justify-self-end">
                  <DeckActions series={series} deck={d} />
                </div>
              </div>
              <div className="mt-10">
                <SlideViewer series={series} deck={d} />
              </div>
            </div>
          </section>
        ))}

        {/* Credit and use */}
        <Section tone="white">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="eyebrow text-pine">About these slides</p>
              <h2 className="display display-md mt-3 text-forest">Credit and use</h2>
            </div>
            <div className="prose-body space-y-4 text-stone lg:col-span-7">
              <p>
                The slides were prepared and presented by Reproduction Specialty Group (RSG) for U.S. Livestock Genetics Export
                (USLGE), including talks by Scott Flanagan, DVM, and Camren Maierle, PhD. RSG shared them with the Centre
                after the live sessions.
              </p>
              <p>
                They are free to view, download and use for learning and extension work. Please credit USLGE and RSG when you use
                them, and check drug, vaccine and dosing guidance with a veterinarian before you apply it on your farm.
              </p>
              <p>
                The sessions are part of the Centre&rsquo;s{" "}
                <Link href="/programmes/sheep-goat-breeding" className="font-semibold text-pine underline-offset-4 hover:underline">
                  sheep and goat breeding programme
                </Link>
                . The recordings and lessons are in the{" "}
                <Link href="/learn#sheep-and-goats" className="font-semibold text-pine underline-offset-4 hover:underline">
                  learning hub
                </Link>
                .
              </p>
            </div>
          </div>
        </Section>

        <Section className="!pt-0" tone="white">
          <CtaPanel
            eyebrow="Questions"
            title="Questions about the training?"
            actions={
              <>
                <ButtonLink href="mailto:bawadb@unijos.edu.ng" variant="wheat">
                  Email Prof. Dauda Bawa
                </ButtonLink>
                <ButtonLink href="/resources" variant="outline-light">
                  All resources
                </ButtonLink>
              </>
            }
          >
            <p>
              For questions about the series, the Centre&rsquo;s sheep and goat programme or future sessions, contact
              Prof. Dauda Bawa, the Centre&rsquo;s contact for the trainings.
            </p>
          </CtaPanel>
        </Section>
      </main>
      <Footer />
    </>
  );
}
