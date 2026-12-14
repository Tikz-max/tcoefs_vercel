import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BarChart3, BookA, BookOpen, CalendarDays, GraduationCap, PenLine, PlayCircle } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { ButtonLink, Section, SectionHeader } from "@/components/site/ui";
import { NewsletterSignup } from "@/components/site/newsletter-signup";
import { LessonTick, TrackProgress } from "@/components/learn/learn-client";
import { ALL_LESSONS, LEARNING_KINDS, SHORT_COURSES, TRACKS } from "@/lib/content/learn";
import { getEvents } from "@/lib/content/events-server";
import { site } from "@/lib/site";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = pageMeta({
  path: "/learn",
  title: "Learning Hub: Free Lessons in Food Security and Livestock",
  description:
    "Free lessons from the TETFund Centre of Excellence in Food Security, University of Jos: sheep and goat breeding and health, genetics, post-harvest management, value chains and Nigeria's food security data, with recorded webinars and short-course updates.",
  image: "/field/lai-training-group.webp",
  keywords: ["sheep and goat training Nigeria", "livestock webinar Nigeria", "post-harvest training Jos", "food security course Nigeria", "TCoEFS learning"],
});

const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
const dateLabel = (iso: string) =>
  new Date(`${iso.length === 7 ? `${iso}-01` : iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const FURTHER = [
  { href: "/learn/glossary", icon: BookA, title: "Glossary", text: "Stunting, wasting, food insecurity, MPI and more, in plain words." },
  { href: "/data", icon: BarChart3, title: "Food security data", text: "Nigeria's figures by state and beside Africa and the world." },
  { href: "/programmes/postgraduate", icon: GraduationCap, title: "Postgraduate study", text: "MSc programmes across four clusters at the University of Jos." },
  { href: "/resources", icon: BookOpen, title: "Training materials", text: "Manuals, extension guides, policy briefs and reports to download." },
  { href: "/videos", icon: PlayCircle, title: "All videos", text: "Every film on the Centre's YouTube channel." },
  { href: "https://blog.tcoefs-unijos.org/write-for-us", icon: PenLine, title: "Write for the blog", text: "Share what you know with farmers, students and researchers.", external: true },
];

export default async function LearnPage() {
  const events = await getEvents();
  const t = today();
  const upcoming = events
    .filter((e) => LEARNING_KINDS.includes(e.kind) && (e.end ?? e.start) >= t)
    .sort((a, b) => a.start.localeCompare(b.start));
  const lessonFor = (eventSlug: string) => ALL_LESSONS.find((l) => l.event === eventSlug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "TCoEFS learning hub",
    itemListElement: ALL_LESSONS.map((l, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `https://www.tcoefs-unijos.org/learn/${l.slug}`,
      name: l.title,
    })),
  };

  return (
    <>
      <Navbar />
      <main id="main">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <PageHero
          crumbs={[{ label: "Study and training", href: "/programmes" }, { label: "Learning hub" }]}
          title="Learn with *the Centre.*"
          lede="Free lessons from our trainings, webinars and lectures, for farmers, extension officers, students and researchers. Watch, read, and keep track of what you have done."
          meta={[`${ALL_LESSONS.length} free lessons`, `${TRACKS.length} learning tracks`, "No sign-up needed"]}
          image="/field/lai-training-group.webp"
          imageAlt="Participants at the Centre's reproductive biotechnology training"
          imagePosition="center 80%"
        />

        {upcoming.length > 0 && (
          <Section tone="white" className="!py-14 sm:!py-16">
            <h2 className="flex items-center gap-2 text-[0.8125rem] font-bold uppercase tracking-[0.12em] text-pine">
              <span className="relative flex size-2.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-pine/60 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2.5 rounded-full bg-pine" />
              </span>
              Live and upcoming
            </h2>
            <ul className="mt-6 grid gap-4 lg:grid-cols-2">
              {upcoming.map((e) => {
                const lesson = lessonFor(e.slug);
                return (
                  <li key={e.slug} className="flex flex-col gap-4 rounded-[8px] bg-mist p-6 sm:flex-row sm:items-start sm:p-7">
                    <div className="shrink-0 rounded-[6px] bg-forest px-4 py-3 text-center text-white sm:w-24">
                      <CalendarDays aria-hidden="true" className="mx-auto size-5 text-lime" />
                      <p className="mt-1 text-[0.8125rem] font-bold leading-tight">{e.start === t ? "Today" : dateLabel(e.start)}</p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[0.8125rem] font-semibold text-pine">
                        {e.kind}
                        {e.time ? ` · ${e.time}` : ""}
                      </p>
                      <h3 className="mt-1 font-display text-[1.25rem] font-bold leading-snug text-ink">{e.title}</h3>
                      <p className="mt-1 text-[0.9375rem] text-stone">{e.place}</p>
                      <div className="mt-4 flex flex-wrap gap-3">
                        {e.registerUrl && (
                          <ButtonLink href={e.registerUrl} variant="ink" icon="up-right" className="!h-11 !px-6">
                            Register
                          </ButtonLink>
                        )}
                        <Link href={lesson ? `/learn/${lesson.slug}` : `/events/${e.slug}`} className="inline-flex h-11 items-center gap-1.5 font-semibold text-pine hover:underline">
                          {lesson ? "What it covers" : "Details"} <ArrowRight aria-hidden="true" className="size-4" />
                        </Link>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Section>
        )}

        <Section tone="mist">
          <SectionHeader
            eyebrow="Learning tracks"
            index="01"
            title="Pick a track, *start anywhere.*"
            lede="Each track gathers the Centre's lessons on one subject. Your progress is kept on this device, so you can come back and carry on."
          />
          <div className="mt-12 space-y-6">
            {TRACKS.map((track, ti) => (
              <article key={track.slug} id={track.slug} className="grid scroll-mt-28 overflow-hidden rounded-[8px] bg-white ring-1 ring-ink/[0.07] lg:grid-cols-12">
                <div className="relative aspect-[16/9] lg:col-span-5 lg:aspect-auto lg:min-h-[22rem]">
                  <Image src={track.image} alt={track.imageAlt} fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" priority={ti === 0} />
                  <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[0.75rem] font-bold text-ink backdrop-blur">
                    Track {ti + 1} · {track.lessons.length} lessons
                  </span>
                </div>
                <div className="flex flex-col p-6 sm:p-9 lg:col-span-7">
                  <h3 className="font-display text-[clamp(1.4rem,2.2vw,1.85rem)] font-bold leading-tight tracking-[-0.02em] text-ink">{track.title}</h3>
                  <p className="mt-3 text-[0.98rem] leading-relaxed text-stone">{track.blurb}</p>
                  <div className="mt-5">
                    <TrackProgress lessons={track.lessons.map((l) => l.slug)} />
                  </div>
                  <ol className="mt-5 divide-y divide-ink/[0.08] border-y border-ink/[0.08]">
                    {track.lessons.map((l, i) => (
                      <li key={l.slug}>
                        <Link href={`/learn/${l.slug}`} className="group flex min-h-14 items-center gap-3 py-3">
                          <LessonTick slug={l.slug} />
                          <span className="min-w-0 flex-1">
                            <span className="block text-[0.75rem] font-semibold text-stone">
                              {i + 1}. {l.format}
                            </span>
                            <span className="block font-semibold leading-snug text-ink group-hover:text-pine">{l.title}</span>
                          </span>
                          <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-ink/40 transition-transform group-hover:translate-x-0.5 group-hover:text-pine" />
                        </Link>
                      </li>
                    ))}
                  </ol>
                  <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                    <ButtonLink href={`/learn/${track.lessons[0].slug}`} variant="ink" icon="right" className="!h-11 !px-6">
                      Start the track
                    </ButtonLink>
                    {track.more && (
                      <Link href={track.more.href} className="text-[0.9375rem] font-semibold text-pine underline-offset-4 hover:underline">
                        {track.more.label}
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section tone="white">
          <SectionHeader
            eyebrow="Short courses"
            index="02"
            title="Hands-on courses *at the Centre.*"
            lede="Practical courses in Jos for farmers, extension officers, students and agribusinesses, with certificates for participants. Dates are announced on the events page and in the newsletter."
          />
          <ul className="mt-12 grid gap-px overflow-hidden rounded-[8px] bg-ink/[0.08] ring-1 ring-ink/[0.08] sm:grid-cols-2 lg:grid-cols-3">
            {SHORT_COURSES.map((c, i) => (
              <li key={c} className="bg-white p-6 sm:p-7">
                <span className="font-display text-[0.875rem] font-bold text-pine">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-3 font-display text-[1.15rem] font-bold leading-snug text-ink">{c}</p>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <ButtonLink href={`mailto:${site.email}?subject=${encodeURIComponent("Short course enquiry")}`} variant="ink">
              Ask about the next course
            </ButtonLink>
            <Link href="/programmes/training-extension" className="font-semibold text-pine underline-offset-4 hover:underline">
              Training and extension
            </Link>
          </div>
        </Section>

        <Section tone="paper">
          <SectionHeader eyebrow="Go further" index="03" title="More ways to *learn with us.*" />
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FURTHER.map((f) => (
              <li key={f.href}>
                <Link
                  href={f.href}
                  {...(f.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex h-full flex-col rounded-[8px] bg-white p-6 ring-1 ring-ink/[0.07] transition-transform hover:-translate-y-0.5"
                >
                  <f.icon aria-hidden="true" className="size-6 text-pine" />
                  <span className="mt-5 flex items-center gap-1.5 font-display text-[1.15rem] font-bold text-ink">
                    {f.title}
                    {f.external ? <ArrowUpRight aria-hidden="true" className="size-4" /> : <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />}
                  </span>
                  <span className="mt-2 text-[0.9375rem] leading-relaxed text-stone">{f.text}</span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-16 grid grid-cols-1 gap-8 rounded-[8px] bg-forest p-6 text-white sm:p-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <h2 className="font-display text-[clamp(1.5rem,2.6vw,2.1rem)] font-bold leading-tight">New lessons and course dates, by email.</h2>
              <p className="mt-2 text-white/75">A few emails a year when a course opens, a webinar is announced or a recording goes up.</p>
            </div>
            <div className="lg:col-span-6">
              <NewsletterSignup source="learn" />
            </div>
          </div>
        </Section>
      </main>
      <Footer />
    </>
  );
}
