import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import Hero, { type HeroLink } from "@/components/home/hero";
import OurWork from "@/components/home/our-work";
import Spotlight from "@/components/home/spotlight";
import FoodNumbers from "@/components/home/food-numbers";
import StateMapTeaser from "@/components/home/state-map";
import Learn from "@/components/home/learn";
import Research from "@/components/home/research";
import GlobalGoals from "@/components/home/global-goals";
import Events from "@/components/home/events";
import Partners from "@/components/home/partners";
import { getHeroSlides, getSiteStats } from "@/lib/content/server";
import { getEvents } from "@/lib/content/events-server";
import { getStories } from "@/lib/content/stories-server";
import { getPublications, hasPage } from "@/lib/content/publications";
import { coverOf, isUpcoming } from "@/lib/content/events";
import { slugOf } from "@/lib/publications/shared";

export const metadata: Metadata = {
  ...pageMeta({
    path: "/",
    title: "TETFund Centre of Excellence in Food Security, University of Jos",
    description:
      "The TETFund Centre of Excellence in Food Security (TCoEFS), University of Jos, Nigeria: research, postgraduate training, livestock breeding, climate-smart agriculture and partnerships for food security in Nigeria and Africa.",
  }),
  title: { absolute: "TETFund Centre of Excellence in Food Security (TCoEFS) | University of Jos, Nigeria" },
};
const homeTitle = "TETFund Centre of Excellence in Food Security (TCoEFS), University of Jos";
metadata.openGraph = { ...metadata.openGraph, title: homeTitle };
metadata.twitter = { ...metadata.twitter, title: homeTitle };

// Refresh at most every five minutes; the admin also refreshes it on save.
export const revalidate = 300;

export default async function Home() {
  const [heroSlides, stats, events, stories, publications] = await Promise.all([
    getHeroSlides(),
    getSiteStats(),
    getEvents(),
    getStories(),
    getPublications(),
  ]);

  // Three pointers along the foot of the hero: the next event (or the latest
  // news), the newest paper and the first initiative in the Spotlight.
  const upcoming = events.filter((e) => isUpcoming(e)).sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || a.start.localeCompare(b.start));
  const event = upcoming[0];
  const paper = publications.find((p) => hasPage(p) && p.abstract);
  const news = stories.news[0];
  const initiative = stories.spotlights[0];
  const more: HeroLink[] = [];
  if (event) more.push({ kicker: "Event", title: event.title, href: `/events/${event.slug}`, image: event.photos[0] ?? coverOf(event) ?? "/field/lai-training-group.webp" });
  else if (news) more.push({ kicker: "News", title: news.title, href: news.href ?? "/news/newsletters-events", image: news.image, external: /^https?:/.test(news.href ?? "") });
  if (paper) more.push({ kicker: "Research", title: paper.title, href: `/publications/${slugOf(paper)}`, image: paper.cover_image ?? "/field/lab-microscope.webp" });
  if (initiative) more.push({ kicker: initiative.label, title: initiative.title, href: initiative.href, image: initiative.image });

  return (
    <>
      <Navbar />
      <main id="main">
        <Hero slides={heroSlides} more={more} />
        <OurWork stats={stats} />
        <Spotlight spotlights={stories.spotlights} />
        <FoodNumbers />
        <StateMapTeaser />
        <Learn />
        <Research />
        <Events events={events} />
        <GlobalGoals />
        <Partners />
      </main>
      <Footer />
    </>
  );
}
