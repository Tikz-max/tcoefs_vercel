import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Check, MapPin, Users } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { DoneButton, LessonPlayer, LessonTick, TrackProgress } from "@/components/learn/learn-client";
import { ButtonLink } from "@/components/site/ui";
import { ALL_LESSONS, lessonBySlug } from "@/lib/content/learn";
import { getEvent } from "@/lib/content/events-server";
import { breadcrumbJsonLd, ldJson, pageMeta } from "@/lib/seo";
import { SlidesCard } from "@/components/site/slides-card";
import { slidesForEvent } from "@/lib/content/training-slides";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return ALL_LESSONS.map((l) => ({ slug: l.slug }));
}

const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
const dateLabel = (iso: string) =>
  iso.length === 7
    ? new Date(`${iso}-01T12:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })
    : new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

async function load(slug: string) {
  const lesson = lessonBySlug(slug);
  if (!lesson) return null;
  const event = lesson.event ? await getEvent(lesson.event) : undefined;
  const video = event?.video ?? lesson.video ?? null;
  const summary = lesson.summary ?? event?.summary ?? "";
  const points = event?.topics?.length ? event.topics : lesson.points ?? [];
  return { lesson, event, video, summary, points };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = await load(slug);
  if (!d) return {};
  return pageMeta({
    path: `/learn/${slug}`,
    title: `${d.lesson.title}: free lesson`,
    description: d.summary,
    image: d.event?.flyer ?? d.event?.photos[0] ?? d.lesson.track.image,
  });
}

export default async function LessonPage({ params }: Props) {
  const { slug } = await params;
  const d = await load(slug);
  if (!d) notFound();
  const { lesson, event, video, summary, points } = d;
  const track = lesson.track;
  const i = track.lessons.findIndex((l) => l.slug === slug);
  const prev = track.lessons[i - 1];
  const next = track.lessons[i + 1];
  const upcoming = event && (event.end ?? event.start) >= today();
  const photos = (event?.photos ?? []).slice(0, 6);
  const paragraphs = (event?.details ?? "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const cover = !video ? event?.flyer ?? event?.photos[0] ?? lesson.image ?? track.image : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": video ? "VideoObject" : "LearningResource",
    name: lesson.title,
    description: summary,
    ...(video
      ? { thumbnailUrl: `https://i.ytimg.com/vi/${video}/hqdefault.jpg`, embedUrl: `https://www.youtube-nocookie.com/embed/${video}`, uploadDate: event ? (event.start.length === 7 ? `${event.start}-01` : event.start) : undefined }
      : { learningResourceType: lesson.format, isAccessibleForFree: true }),
    publisher: { "@id": "https://www.tcoefs-unijos.org/#organization" },
    url: `https://www.tcoefs-unijos.org/learn/${slug}`,
  };

  return (
    <>
      <Navbar />
      <main id="main" className="bg-paper">
        <script type="application/ld+json" dangerouslySetInnerHTML={ldJson([jsonLd, breadcrumbJsonLd([{ label: "Learning hub", href: "/learn" }, { label: lesson.title }], `/learn/${slug}`)])} />
        <div className="shell pb-20 pt-6 sm:pt-8 lg:pb-28">
          <nav aria-label="Breadcrumb" className="text-[0.875rem] text-stone">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <li>
                <Link href="/learn" className="hover:text-pine hover:underline">Learning hub</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={`/learn#${track.slug}`} className="hover:text-pine hover:underline">{track.title}</Link>
              </li>
            </ol>
          </nav>

          <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:gap-12">
            <article className="min-w-0 lg:col-span-8">
              <p className="text-[0.875rem] font-semibold text-pine">
                Lesson {i + 1} of {track.lessons.length} · {lesson.format}
              </p>
              <h1 className="mt-2 font-display text-[clamp(1.9rem,4vw,3rem)] font-bold leading-[1.05] tracking-[-0.03em] text-ink">{lesson.title}</h1>
              {lesson.by && <p className="mt-3 text-[1rem] text-stone">{lesson.by}</p>}

              <div className="mt-7">
                {video ? (
                  <LessonPlayer id={video} title={lesson.title} />
                ) : cover ? (
                  <div className="relative aspect-video overflow-hidden rounded-[8px] bg-mist">
                    <Image src={cover} alt="" fill sizes="(min-width:1024px) 60vw, 100vw" className={event?.flyer && cover === event.flyer ? "object-contain" : "object-cover"} priority />
                  </div>
                ) : null}
              </div>

              {!video && event && !lesson.tool && (
                <p className="mt-3 rounded-[6px] bg-mist px-4 py-3 text-[0.9375rem] text-ink">
                  {upcoming
                    ? "This session is live. Register below to join it; a recording will be added here if one is shared."
                    : slidesForEvent(event.slug)
                      ? "There is no recording of this session yet. Its slides are below, with the Centre's notes."
                      : "There is no recording of this session yet. The notes below are from the Centre's write-up."}
                </p>
              )}

              {lesson.event && <SlidesCard event={lesson.event} className="mt-6" />}

              {summary && <p className="mt-8 text-[1.125rem] leading-relaxed text-ink">{summary}</p>}

              {points.length > 0 && (
                <section className="mt-8">
                  <h2 className="font-display text-[1.25rem] font-bold text-ink">What it covers</h2>
                  <ul className="mt-4 space-y-3">
                    {points.map((p) => (
                      <li key={p} className="flex gap-3 text-[1rem] leading-relaxed text-ink">
                        <Check aria-hidden="true" className="mt-1 size-5 shrink-0 text-pine" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {paragraphs.length > 0 && (
                <section className="mt-8 space-y-4 text-[1rem] leading-relaxed text-stone">
                  <h2 className="font-display text-[1.25rem] font-bold text-ink">About the session</h2>
                  {paragraphs.map((p) => (
                    <p key={p.slice(0, 40)}>{p}</p>
                  ))}
                </section>
              )}

              {lesson.tool && (
                <div className="mt-8">
                  <ButtonLink href={lesson.tool.href} variant="ink" icon="right">
                    {lesson.tool.label}
                  </ButtonLink>
                </div>
              )}

              {photos.length > 0 && (
                <section className="mt-10">
                  <h2 className="sr-only">Photographs</h2>
                  <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {photos.map((src) => (
                      <li key={src} className="relative aspect-[4/3] overflow-hidden rounded-[6px] bg-mist">
                        <Image src={src} alt="" fill sizes="(min-width:1024px) 20vw, 50vw" className="object-cover" />
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <div className="mt-10 flex flex-col gap-4 border-t border-ink/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
                <DoneButton slug={slug} />
                {next ? (
                  <Link href={`/learn/${next.slug}`} className="inline-flex min-h-12 items-center gap-2 font-semibold text-pine hover:underline">
                    Next: {next.title} <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                ) : (
                  <Link href="/learn" className="inline-flex min-h-12 items-center gap-2 font-semibold text-pine hover:underline">
                    Back to all tracks <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                )}
              </div>
              {prev && (
                <Link href={`/learn/${prev.slug}`} className="mt-2 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] text-stone hover:text-pine">
                  <ArrowLeft aria-hidden="true" className="size-4" /> Previous: {prev.title}
                </Link>
              )}
            </article>

            <aside className="space-y-6 lg:col-span-4">
              {event && (
                <div className="rounded-[8px] bg-white p-6 ring-1 ring-ink/[0.07]">
                  <h2 className="text-[0.75rem] font-bold uppercase tracking-[0.12em] text-stone">The session</h2>
                  <dl className="mt-4 space-y-3 text-[0.9375rem]">
                    <div className="flex gap-3">
                      <dt><CalendarDays aria-label="Date" className="size-5 text-pine" /></dt>
                      <dd className="text-ink">
                        {dateLabel(event.start)}
                        {event.end && event.end !== event.start ? ` to ${dateLabel(event.end)}` : ""}
                        {event.time ? `, ${event.time}` : ""}
                      </dd>
                    </div>
                    <div className="flex gap-3">
                      <dt><MapPin aria-label="Place" className="size-5 text-pine" /></dt>
                      <dd className="text-ink">{event.place}</dd>
                    </div>
                    {event.partners.length > 0 && (
                      <div className="flex gap-3">
                        <dt><Users aria-label="With" className="size-5 text-pine" /></dt>
                        <dd className="text-ink">{event.partners.join(", ")}</dd>
                      </div>
                    )}
                  </dl>
                  {event.audience && <p className="mt-4 text-[0.875rem] leading-relaxed text-stone">For: {event.audience}</p>}
                  <div className="mt-5 flex flex-col gap-3">
                    {upcoming && event.registerUrl && (
                      <ButtonLink href={event.registerUrl} variant="ink" icon="up-right" className="w-full">
                        Register
                      </ButtonLink>
                    )}
                    <Link href={`/events/${event.slug}`} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-pine hover:underline">
                      The event page <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                  </div>
                </div>
              )}

              <div className="rounded-[8px] bg-forest p-6 text-white">
                <p className="text-[0.75rem] font-bold uppercase tracking-[0.12em] text-lime">Track</p>
                <h2 className="mt-2 font-display text-[1.2rem] font-bold leading-snug">{track.title}</h2>
                <div className="mt-4">
                  <TrackProgress lessons={track.lessons.map((l) => l.slug)} tone="dark" />
                </div>
                <ol className="mt-5 space-y-1">
                  {track.lessons.map((l) => (
                    <li key={l.slug}>
                      <Link
                        href={`/learn/${l.slug}`}
                        aria-current={l.slug === slug ? "page" : undefined}
                        className={`flex min-h-11 items-center gap-3 rounded-[6px] px-2 py-2 text-[0.9375rem] ${l.slug === slug ? "bg-white/10 font-bold" : "text-white/85 hover:bg-white/5"}`}
                      >
                        <span className="rounded-full bg-white p-0.5"><LessonTick slug={l.slug} /></span>
                        {l.title}
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
