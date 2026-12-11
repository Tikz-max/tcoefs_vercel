import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { SubscribeCalendar } from "@/components/site/add-to-calendar";
import { NewsletterSignup } from "@/components/site/newsletter-signup";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { EventArchive } from "@/components/site/event-archive";
import { isUpcoming } from "@/lib/content/events";
import { getEvents } from "@/lib/content/events-server";

export const metadata: Metadata = pageMeta({
  path: "/events",
  title: "Events, Training and Webinars",
  description:
    "Workshops, training, webinars, lectures, field visits and study tours on food security, livestock breeding and climate-smart agriculture at the TETFund Centre of Excellence in Food Security, University of Jos.",
});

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
            <div className="mb-12 grid grid-cols-[minmax(0,1fr)] gap-6 rounded-[24px] bg-forest p-6 text-white sm:p-9 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
              <div>
                <h2 className="font-display text-[1.5rem] font-bold tracking-[-0.02em]">Never miss an event</h2>
                <p className="mt-1 max-w-xl text-white/75">
                  Add the Centre&apos;s events calendar to your phone or computer. New events appear in it by themselves. Or read our{" "}
                  <Link href="/news/newsletters-events" className="font-semibold text-lime underline-offset-4 hover:underline">newsletters</Link>.
                </p>
              </div>
              <SubscribeCalendar />
              <div className="border-t border-white/12 pt-6 lg:col-span-2">
                <p className="mb-3 font-semibold">Or get event announcements by email</p>
                <div className="max-w-xl"><NewsletterSignup source="events" /></div>
              </div>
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
