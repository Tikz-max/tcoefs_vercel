import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarDays, Check, Clock, Mail, MapPin, Users } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { EventMedia, FlyerButton, ShareEvent } from "@/components/site/event-media";
import { AddToCalendar, EventWhen } from "@/components/site/add-to-calendar";
import { SlidesCard } from "@/components/site/slides-card";
import { eventTimes, googleCalendarUrl, outlookCalendarUrl } from "@/lib/content/calendar";
import { getEvent, getEvents } from "@/lib/content/events-server";
import { DEFAULT_SHARE_IMAGE, breadcrumbJsonLd, ldJson, seoDescription, seoTitle } from "@/lib/seo";
import { builtInEvents, coverOf, eventDate, isUpcoming } from "@/lib/content/events";

const SITE = "https://www.tcoefs-unijos.org";

export const revalidate = 300;
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const list = await getEvents().catch(() => builtInEvents);
  return list.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const e = await getEvent(slug);
  if (!e) return { title: "Event" };
  const cover = coverOf(e);
  const description = seoDescription(`${eventDate(e)}, ${e.place}. ${e.summary}`);
  return {
    title: { absolute: seoTitle(e.title) },
    description,
    alternates: { canonical: `/events/${e.slug}` },
    openGraph: {
      type: "article",
      title: e.title,
      description,
      url: `/events/${e.slug}`,
      images: [{ url: cover ?? DEFAULT_SHARE_IMAGE }],
    },
    twitter: { card: "summary_large_image", title: e.title, description },
  };
}

export default async function EventPage({ params }: Props) {
  const { slug } = await params;
  const e = await getEvent(slug);
  if (!e) notFound();

  const all = await getEvents();
  const upcoming = isUpcoming(e);
  const url = `${SITE}/events/${e.slug}`;
  const hero = e.photos[0] ?? null;
  const others = all.filter((x) => x.slug !== e.slug).slice(0, 3);
  const paragraphs = (e.details ?? "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const online = /online|zoom|virtual|webinar/i.test(`${e.place} ${e.kind}`);
  const times = upcoming ? eventTimes(e) : null;
  const cal = times ? { google: googleCalendarUrl(e)!, outlook: outlookCalendarUrl(e)!, ics: `/events/${e.slug}/ics` } : null;
  const startIso = times ? (times.allDay ? `${e.start}T00:00:00+01:00` : times.start.toISOString()) : null;

  const ld = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.title,
    description: e.summary,
    startDate: e.start,
    ...(e.end ? { endDate: e.end } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: online ? "https://schema.org/OnlineEventAttendanceMode" : "https://schema.org/OfflineEventAttendanceMode",
    location: online ? { "@type": "VirtualLocation", url: e.registerUrl ?? url } : { "@type": "Place", name: e.place, address: e.place },
    ...(coverOf(e) ? { image: [`${SITE}${coverOf(e)}`] } : {}),
    organizer: { "@type": "Organization", name: "TETFund Centre of Excellence in Food Security, University of Jos", url: SITE },
    url,
  };

  return (
    <>
      <Navbar />
      <main id="main">
        <script type="application/ld+json" dangerouslySetInnerHTML={ldJson([ld, breadcrumbJsonLd([{ label: "Events", href: "/events" }, { label: e.title }], `/events/${e.slug}`)])} />

        {/* Header */}
        <section className="relative isolate bg-forest text-white">
          <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
            {hero ? (
              <>
                <Image src={hero} alt="" fill priority sizes="100vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/35" />
              </>
            ) : (
              <div className="pointer-events-none absolute -right-1/4 -top-1/2 h-[160%] w-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(200,245,106,0.16),transparent)]" />
            )}
          </div>
          <div className={`shell ${hero ? "pb-14 pt-28 sm:pt-36" : "pb-14 pt-14 sm:pt-20"}`}>
            <Link href="/events" className="inline-flex items-center gap-2 text-[0.9rem] text-white/80 hover:text-white">
              <ArrowLeft className="size-4" /> All events
            </Link>
            <div className="mt-6 flex flex-wrap items-center gap-2 text-[0.85rem]">
              {upcoming && <span className="rounded-full bg-lime px-3 py-1 font-semibold text-ink">Upcoming</span>}
              <span className="rounded-full bg-white/15 px-3 py-1 font-semibold backdrop-blur">{e.kind}</span>
            </div>
            <h1 className="display mt-5 max-w-4xl text-[clamp(2.1rem,4.6vw,3.9rem)]">{e.title}</h1>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[1rem] text-white/85">
              <li className="flex items-center gap-2"><CalendarDays className="size-4 text-lime" /> {eventDate(e)}</li>
              {e.time && <li className="flex items-center gap-2"><Clock className="size-4 text-lime" /> {e.time}</li>}
              {e.place && <li className="flex items-center gap-2"><MapPin className="size-4 text-lime" /> {e.place}</li>}
            </ul>
            {startIso && times && <EventWhen startIso={startIso} allDay={times.allDay} />}
            {(upcoming && e.registerUrl) || cal ? (
              <div className="mt-8 flex flex-wrap gap-3">
                {upcoming && e.registerUrl && (
                  <a href={e.registerUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-lime px-7 font-semibold text-ink transition-transform hover:-translate-y-0.5">
                    Register <ArrowUpRight className="size-4" />
                  </a>
                )}
                {cal && <AddToCalendar links={cal} tone="dark" />}
              </div>
            ) : null}
          </div>
        </section>

        {/* Body */}
        <section className="bg-paper py-14 sm:py-20">
          <div className={`shell grid gap-12 ${e.flyer ? "lg:grid-cols-12" : ""}`}>
            <div className={e.flyer ? "lg:col-span-7" : "max-w-3xl"}>
              <p className="text-[1.15rem] leading-relaxed text-ink">{e.summary}</p>
              {paragraphs.map((p) => (
                <p key={p.slice(0, 40)} className="prose-body mt-5 text-stone">{p}</p>
              ))}

              {e.topics && e.topics.length > 0 && (
                <div className="mt-10">
                  <h2 className="font-display text-[1.35rem] font-bold tracking-[-0.02em] text-ink">{upcoming ? "What you will learn" : "What it covered"}</h2>
                  <ul className="mt-4 space-y-2.5">
                    {e.topics.map((t) => (
                      <li key={t} className="flex items-start gap-3 text-[1rem] text-ink/85"><Check className="mt-1 size-4 shrink-0 text-pine" /> {t}</li>
                    ))}
                  </ul>
                </div>
              )}

              <SlidesCard event={e.slug} className="mt-10" />

              <dl className="mt-10 space-y-4 border-t border-line pt-8 text-[1rem]">
                {e.audience && (
                  <div className="relative pl-7"><dt className="font-semibold text-ink"><Users aria-hidden="true" className="absolute left-0 top-1 size-4 text-pine" />Open to</dt><dd className="text-stone">{e.audience}</dd></div>
                )}
                {e.contact && (e.contact.name || e.contact.email) && (
                  <div className="relative pl-7"><dt className="font-semibold text-ink"><Mail aria-hidden="true" className="absolute left-0 top-1 size-4 text-pine" />Enquiries</dt><dd className="text-stone">{e.contact.name}{e.contact.name && e.contact.email ? ", " : ""}{e.contact.email && <a href={`mailto:${e.contact.email}`} className="font-semibold text-pine underline-offset-4 hover:underline">{e.contact.email}</a>}</dd></div>
                )}
                {e.partners.length > 0 && (
                  <div><dt className="font-semibold text-ink">With</dt><dd className="mt-2 flex flex-wrap gap-2">{e.partners.map((p) => <span key={p} className="rounded-full bg-mist px-3 py-1 text-[0.85rem] font-medium text-ink">{p}</span>)}</dd></div>
                )}
              </dl>

              {((upcoming && e.registerUrl) || cal) && (
                <div className="mt-8 flex flex-wrap gap-3">
                  {upcoming && e.registerUrl && (
                    <a href={e.registerUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-forest px-7 font-semibold text-white transition-colors hover:bg-leaf">
                      Register <ArrowUpRight className="size-4" />
                    </a>
                  )}
                  {cal && <AddToCalendar links={cal} />}
                </div>
              )}

              <div className="mt-10 border-t border-line pt-8">
                <h2 className="text-[0.95rem] font-semibold text-ink">Share this event</h2>
                <div className="mt-3"><ShareEvent url={url} title={e.title} /></div>
              </div>
            </div>
            {e.flyer && (
              <aside className="lg:col-span-4 lg:col-start-9">
                <div className="lg:sticky lg:top-28"><FlyerButton src={e.flyer} title={e.title} /></div>
              </aside>
            )}
          </div>
        </section>

        {(e.photos.length > 0 || e.video) && (
          <section className="bg-mist py-14 sm:py-20">
            <div className="shell">
              <h2 className="display text-[clamp(1.75rem,3vw,2.5rem)] text-ink">{e.photos.length > 0 ? "Photographs" : "Film"}</h2>
              <div className="mt-8"><EventMedia photos={e.photos} video={e.video} title={e.title} /></div>
            </div>
          </section>
        )}

        {others.length > 0 && (
          <section className="bg-paper py-14 sm:py-20">
            <div className="shell">
              <div className="flex items-end justify-between gap-4">
                <h2 className="display text-[clamp(1.75rem,3vw,2.5rem)] text-ink">More events</h2>
                <Link href="/events" className="font-semibold text-pine underline-offset-4 hover:underline">All events</Link>
              </div>
              <ul className="mt-8 grid gap-4 md:grid-cols-3">
                {others.map((o) => {
                  const cover = o.photos[0] ?? o.flyer;
                  return (
                    <li key={o.slug}>
                      <Link href={`/events/${o.slug}`} className="group block h-full overflow-hidden rounded-[8px] border border-black/[0.06] bg-white">
                        <span className="relative block aspect-[16/10] bg-mist">
                          {cover ? (
                            <Image src={cover} alt="" fill sizes="(min-width:768px) 30vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                          ) : (
                            <span className="absolute inset-0 flex flex-col justify-end bg-forest p-5 text-white">
                              <CalendarDays className="size-6 text-lime" />
                              <span className="mt-3 font-display text-[1.6rem] font-bold leading-none tracking-[-0.02em]">{eventDate(o)}</span>
                            </span>
                          )}
                        </span>
                        <span className="block p-5">
                          <span className="text-[0.82rem] font-semibold text-pine">{o.kind} · {eventDate(o)}</span>
                          <span className="mt-1.5 block font-display text-[1.1rem] font-bold leading-snug tracking-[-0.015em] text-ink group-hover:text-pine">{o.title}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
