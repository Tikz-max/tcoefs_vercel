import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowRight,
  BookOpenText,
  Camera,
  FileText,
  GraduationCap,
  PlayCircle,
  type LucideIcon,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { ButtonLink, Section, SectionHeader } from "@/components/site/ui";
import { CtaPanel } from "@/components/site/blocks";
import { getLibrary, type LibraryDocument } from "@/lib/content/resources";
import { getPublications } from "@/lib/content/publications";
import { ALL_LESSONS } from "@/lib/content/learn";
import { getPublicUrl as newsletterUrl } from "@/lib/r2/newsletters";
import { SLIDE_SERIES, slideSrc, totalSlides } from "@/lib/content/training-slides";

export const revalidate = 300;

function DocumentRow({ doc }: { doc: LibraryDocument }) {
  return (
    <li className="grid gap-x-8 gap-y-4 border-b border-line py-7 sm:grid-cols-[auto_1fr_auto] sm:items-center">
      <span aria-hidden="true" className="hidden size-12 place-items-center rounded-[6px] bg-mist text-pine sm:grid">
        <FileText className="size-5" strokeWidth={1.6} />
      </span>
      <div className="min-w-0">
        <p className="text-[0.8rem] font-semibold uppercase tracking-[0.08em] text-pine">
          {doc.kind}
          {doc.year && <span className="ml-2 text-stone">· {doc.year}</span>}
        </p>
        <h3 className="mt-1.5 font-display text-[1.15rem] font-bold leading-snug tracking-[-0.015em] text-ink">{doc.title}</h3>
        {doc.description && <p className="mt-1.5 max-w-[68ch] text-[0.95rem] leading-relaxed text-stone">{doc.description}</p>}
      </div>
      <a
        href={doc.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Download ${doc.title} (PDF)`}
        className="inline-flex h-11 shrink-0 items-center justify-self-start gap-2 rounded-full border-2 border-leaf px-5 text-[0.9rem] font-bold text-leaf transition-colors hover:bg-leaf hover:text-white sm:justify-self-end"
      >
        <ArrowDownToLine aria-hidden="true" className="size-4" /> PDF
      </a>
    </li>
  );
}

function SeriesCard() {
  return (
    <ul className="grid gap-6">
      {SLIDE_SERIES.map((s) => (
        <li key={s.slug}>
          <Link href={`/resources/${s.slug}`} className="group grid overflow-hidden rounded-[8px] bg-forest text-white lg:grid-cols-12">
            <span className="relative grid grid-cols-3 gap-px bg-forest lg:col-span-6">
              {s.decks.map((d) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={d.id}
                  src={slideSrc(s, d, d.tile?.slide ?? d.cover)}
                  alt=""
                  width={1280}
                  height={720}
                  loading="lazy"
                  style={{ objectPosition: d.tile?.position ?? "center" }}
                  className="aspect-[4/5] size-full object-cover opacity-90 transition-opacity duration-500 group-hover:opacity-100 lg:aspect-auto lg:min-h-[16rem]"
                />
              ))}
            </span>
            <span className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-6">
              <span className="text-[0.8rem] font-semibold uppercase tracking-[0.08em] text-lime">
                Slide decks · {s.decks.length} parts · {totalSlides(s)} slides
              </span>
              <span className="display display-md mt-3 block text-white">{s.title}</span>
              <span className="mt-3 block text-[0.95rem] leading-relaxed text-white/75">
                Presented by Reproduction Specialty Group for U.S. Livestock Genetics Export: reproduction and artificial
                insemination, breed selection, nutrition and grazing, disease, biosecurity and parasite control.
              </span>
              <span className="mt-6 inline-flex items-center gap-2 font-semibold text-lime">
                View and download the slides
                <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function LinkTile({ href, icon: Icon, title, text, meta }: { href: string; icon: LucideIcon; title: string; text: string; meta?: string }) {
  return (
    <li>
      <Link href={href} className="group flex h-full flex-col rounded-[8px] border border-line bg-white p-7 transition-shadow hover:shadow-[0_8px_30px_rgb(8_23_15/0.08)]">
        <span className="flex items-start justify-between">
          <Icon aria-hidden="true" strokeWidth={1.4} className="size-7 text-pine" />
          {meta && <span className="text-[0.8rem] font-semibold text-stone">{meta}</span>}
        </span>
        <span className="mt-8 font-display text-[1.2rem] font-bold tracking-[-0.015em] text-ink group-hover:text-pine">{title}</span>
        <span className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-stone">{text}</span>
        <span className="mt-5 inline-flex items-center gap-2 text-[0.9rem] font-semibold text-pine">
          Open <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </Link>
    </li>
  );
}

export default async function ResourcesPage() {
  const [{ groups, newsletters }, publications] = await Promise.all([getLibrary(), getPublications()]);
  const training = groups.find((g) => g.key === "Training Materials");
  const others = groups.filter((g) => g !== training);
  const decks = SLIDE_SERIES.reduce((n, s) => n + s.decks.length, 0);
  const documents = groups.reduce((n, g) => n + g.documents.length, 0);
  let index = 0;
  const next = () => String(++index).padStart(2, "0");

  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero
          crumbs={[{ label: "Resources" }]}
          title="Resources and *downloads.*"
          lede="Training materials, slide decks and newsletters from the TETFund Centre of Excellence in Food Security, free to view and download. Research papers by the Centre's scientists are in the research repository."
          image="/field/inaugural-lecture.webp"
          imageAlt="Academics on stage at the 123rd University of Jos inaugural lecture"
          imagePosition="center 40%"
        >
          <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-6 border-t border-white/25 pt-6">
            {[
              { label: "Slide decks", value: decks },
              { label: "Documents", value: documents },
              { label: "Newsletter issues", value: newsletters.length },
              { label: "Research papers", value: publications.length },
            ]
              .filter((s) => s.value > 0)
              .map(({ label, value }) => (
                <div key={label}>
                  <dd className="display text-[2.25rem] leading-none text-lime">{value}</dd>
                  <dt className="mt-2 text-[0.875rem] text-white/80">{label}</dt>
                </div>
              ))}
          </dl>
        </PageHero>

        {/* Training materials: slide decks, then manuals and presentations */}
        <Section tone="white">
          <SectionHeader
            eyebrow="Training materials"
            index={next()}
            title="Learn from our *trainings.*"
            lede="Slides, manuals and presentations from the Centre's courses, webinars and lectures, for farmers, extension officers, students and researchers."
          />
          <div className="mt-12">
            <SeriesCard />
          </div>
          {training && (
            <ul className="mt-10 border-t border-line">
              {training.documents.map((d) => (
                <DocumentRow key={d.id} doc={d} />
              ))}
            </ul>
          )}
        </Section>

        {/* Newsletters */}
        {newsletters.length > 0 && (
          <Section tone="mist">
            <SectionHeader
              eyebrow="Newsletters"
              index={next()}
              title="Quarterly *newsletters.*"
              lede="News from the Office of the Director on the Centre's research, training, partnerships and demonstration projects."
              aside={
                <Link href="/news/newsletters-events" className="mt-4 inline-flex items-center gap-2 font-semibold text-pine hover:underline">
                  Newsletters and upcoming events <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              }
            />
            <ul className="mt-12 border-t border-line">
              {newsletters.map((n) => (
                <DocumentRow
                  key={n.id}
                  doc={{
                    id: n.id,
                    title: `TCoEFS Newsletter, ${n.volume}, ${n.issue}`,
                    kind: "Newsletter",
                    description: n.title.replace(/\.$/, "") === "From the Office of the Director" ? `${n.date} edition.` : `${n.title.replace(/\.$/, "")}. ${n.date} edition.`,
                    year: "",
                    href: newsletterUrl(n.r2_key),
                    featured: n.is_latest,
                  }}
                />
              ))}
            </ul>
          </Section>
        )}

        {/* Any other document groups added in Admin > Resources */}
        {others.map((g, i) => (
          <Section key={g.key} tone={i % 2 === 0 ? "white" : "mist"}>
            <SectionHeader eyebrow={g.eyebrow} index={next()} title={g.title} lede={g.lede} />
            <ul className="mt-12 border-t border-line">
              {g.documents.map((d) => (
                <DocumentRow key={d.id} doc={d} />
              ))}
            </ul>
          </Section>
        ))}

        {/* Elsewhere on the site */}
        <Section tone="white">
          <SectionHeader eyebrow="More from the Centre" index={next()} title="Research, lessons and *media.*" />
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <LinkTile
              href="/publications"
              icon={BookOpenText}
              title="Research repository"
              text="Papers by the Centre's scientists, with abstracts, citations and open-access PDFs."
              meta={publications.length ? `${publications.length} papers` : undefined}
            />
            <LinkTile
              href="/learn"
              icon={GraduationCap}
              title="Learning hub"
              text="Free lessons and recorded webinars from the Centre's trainings."
              meta={`${ALL_LESSONS.length} lessons`}
            />
            <LinkTile href="/gallery" icon={Camera} title="Photo gallery" text="The Centre's work in photographs, from the field to the classroom." />
            <LinkTile href="/videos" icon={PlayCircle} title="Videos" text="Films and recordings from the Centre's YouTube channel." />
          </ul>
        </Section>

        <Section className="!pt-0" tone="white">
          <CtaPanel
            eyebrow="Requests"
            title="Looking for a document?"
            actions={
              <>
                <ButtonLink href="mailto:tcoefs@unijos.edu.ng?subject=Resource%20request" variant="wheat">
                  Request a resource
                </ButtonLink>
                <ButtonLink href="/contact" variant="outline-light">
                  Contact the Centre
                </ButtonLink>
              </>
            }
          >
            <p>
              For reports, datasets or partnership documents that are not listed here, write to the Centre and we will share
              what we can.
            </p>
          </CtaPanel>
        </Section>
      </main>
      <Footer />
    </>
  );
}
