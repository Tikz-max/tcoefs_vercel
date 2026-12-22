import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import { SafeImage } from "@/components/site/safe-image";
import { CapsTitle } from "@/components/site/ui";
import { eventDate, isUpcoming, type CentreEvent } from "@/lib/content/events";

/**
 * Three events, after the events listing on worldbank.org: what is coming
 * up first, then the most recent, each with its kind, date and place.
 */
export default function Events({ events }: { events: CentreEvent[] }) {
  const upcoming = events.filter((e) => isUpcoming(e)).sort((a, b) => a.start.localeCompare(b.start));
  const past = events.filter((e) => !isUpcoming(e)).sort((a, b) => b.start.localeCompare(a.start));
  const list = [...upcoming, ...past].slice(0, 3);
  if (list.length === 0) return null;

  return (
    <section aria-labelledby="events-title" className="bg-mist py-20 sm:py-24">
      <div className="shell">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 id="events-title" className="display title-caps display-lg text-forest">
              <CapsTitle text="Events and *training*" />
            </h2>
            <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-stone">
              Workshops, courses, webinars and field days, with photographs from each.
            </p>
          </div>
        </div>

        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {list.map((e) => {
            const soon = isUpcoming(e);
            // A photograph reads better in a card than a text flyer.
            const img = e.photos[0] ?? e.flyer ?? null;
            const flyer = !e.photos[0] && !!e.flyer;
            return (
              <li key={e.slug}>
                <Link href={`/events/${e.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[8px] bg-white shadow-[0_1px_2px_rgba(11,42,28,0.06)] transition-transform duration-300 hover:-translate-y-0.5">
                  <span className="relative isolate block aspect-[16/10] overflow-hidden bg-cloud">
                    {/* A flyer is shown whole, on a soft blur of itself */}
                    {img && flyer && <SafeImage src={img} alt="" fill sizes="160px" className="scale-125 object-cover opacity-60 blur-xl" />}
                    {img && (
                      <SafeImage
                        src={img}
                        alt=""
                        fill
                        sizes="(min-width:768px) 31vw, 100vw"
                        className={`transition-transform duration-700 group-hover:scale-[1.03] ${flyer ? "object-contain object-[78%_50%] py-3" : "object-cover"}`}
                      />
                    )}
                    <span className={`absolute left-4 top-4 rounded-full px-3 py-1 text-[0.75rem] font-bold uppercase tracking-[0.06em] ${soon ? "bg-lime text-ink" : "bg-white/90 text-stone"}`}>
                      {soon ? "Upcoming" : "Past event"}
                    </span>
                  </span>
                  <span className="flex flex-1 flex-col p-6">
                    <span className="eyebrow text-stone">{e.kind}</span>
                    <span className="mt-2 text-[1.1875rem] font-bold leading-snug text-forest underline-offset-4 group-hover:underline">{e.title}</span>
                    <span className="mt-auto flex flex-col gap-1.5 pt-5 text-[0.9rem] text-stone">
                      <span className="flex items-center gap-2"><CalendarDays aria-hidden="true" className="size-4 text-pine" /> {eventDate(e)}</span>
                      {e.place && <span className="flex items-center gap-2"><MapPin aria-hidden="true" className="size-4 shrink-0 text-pine" /> <span className="line-clamp-1">{e.place}</span></span>}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/events" className="inline-flex h-12 items-center rounded-full bg-leaf px-8 text-[0.9375rem] font-bold text-white transition-colors hover:bg-forest active:scale-[.985]">
            All events
          </Link>
          <Link href="/news/newsletters-events" className="inline-flex h-12 items-center rounded-full border-2 border-leaf px-8 text-[0.9375rem] font-bold text-leaf transition-colors hover:bg-leaf hover:text-white active:scale-[.985]">
            Newsletters
          </Link>
        </div>
      </div>
    </section>
  );
}
