import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, Clock, MapPin } from "lucide-react";
import { eventDate, type CentreEvent } from "@/lib/content/events";
import { AddToCalendar } from "@/components/site/add-to-calendar";
import { eventTimes, googleCalendarUrl, outlookCalendarUrl } from "@/lib/content/calendar";

/** Homepage banner for an upcoming event marked "Feature on the homepage" in the admin. */
export default function FeaturedEvent({ event }: { event: CentreEvent | null }) {
  if (!event) return null;
  return (
    <section aria-label="Upcoming event" className="bg-forest text-white">
      <div className="shell flex flex-col gap-6 py-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <p className="flex items-center gap-3 text-[0.85rem] font-semibold">
            <span className="rounded-full bg-lime px-3 py-1 text-ink">Coming up</span>
            <span className="text-white/70">{event.kind}</span>
          </p>
          <h2 className="mt-3 font-display text-[clamp(1.3rem,2.2vw,1.75rem)] font-bold leading-snug tracking-[-0.02em]">
            <Link href={`/events/${event.slug}`} className="hover:text-lime">{event.title}</Link>
          </h2>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[0.95rem] text-white/80">
            <li className="flex items-center gap-2"><CalendarDays className="size-4 text-lime" /> {eventDate(event)}</li>
            {event.time && <li className="flex items-center gap-2"><Clock className="size-4 text-lime" /> {event.time}</li>}
            {event.place && <li className="flex items-center gap-2"><MapPin className="size-4 text-lime" /> {event.place}</li>}
          </ul>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          {event.registerUrl && (
            <a href={event.registerUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-lime px-6 font-semibold text-ink transition-transform hover:-translate-y-0.5">
              Register <ArrowUpRight className="size-4" />
            </a>
          )}
          {eventTimes(event) && <AddToCalendar tone="dark" links={{ google: googleCalendarUrl(event)!, outlook: outlookCalendarUrl(event)!, ics: `/events/${event.slug}/ics` }} />}
          <Link href={`/events/${event.slug}`} className="inline-flex h-12 items-center gap-2 rounded-full border border-white/30 px-6 font-semibold transition-colors hover:border-white">
            Details <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
