import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { EventArchive } from "@/components/site/event-archive";
import { isUpcoming } from "@/lib/content/events";
import { getEvents } from "@/lib/content/events-server";

export const metadata: Metadata = {
  title: "Events",
  description: "Workshops, training, webinars, lectures, visits and field work at the TETFund Centre of Excellence in Food Security, University of Jos.",
};

export const revalidate = 300;

export default async function EventsPage() {
  const events = await getEvents();
  const upcoming = events.filter((e) => isUpcoming(e)).reverse();
  const past = events.filter((e) => !isUpcoming(e));
  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero
          crumbs={[{ label: "News and events", href: "/news/newsletters-events" }, { label: "Events" }]}
          title="Events"
          lede="Workshops, training, webinars, lectures, partner visits and field work, with photographs from each."
          image="/field/lai-training-group.webp"
          imageAlt="Participants and facilitators of the reproductive biotechnology training"
          imagePosition="center 45%"
          meta={[`${events.length} events since August 2025`]}
        />
        <section className="bg-mist py-16 sm:py-24">
          <div className="shell">
            <div className="mb-12 flex flex-col gap-4 rounded-[24px] bg-forest p-7 text-white sm:flex-row sm:items-center sm:justify-between sm:p-9">
              <div>
                <h2 className="font-display text-[1.5rem] font-bold tracking-[-0.02em]">Coming up</h2>
                <p className="mt-1 text-white/75">Upcoming events, quarterly newsletters and how to take part.</p>
              </div>
              <Link href="/news/newsletters-events" className="inline-flex h-12 items-center self-start rounded-full bg-lime px-7 font-semibold text-ink sm:self-auto">
                Newsletters and upcoming events
              </Link>
            </div>
            {upcoming.length > 0 && (
              <div className="mb-16">
                <h2 className="display text-[clamp(2rem,4vw,3.5rem)] text-ink">Upcoming</h2>
                <div className="mt-8">
                  <EventArchive events={upcoming} />
                </div>
              </div>
            )}
            <h2 className="display text-[clamp(2rem,4vw,3.5rem)] text-ink">Past events</h2>
            <div className="mt-8">
              <EventArchive events={past} />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
