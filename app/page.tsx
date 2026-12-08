import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import Hero from "@/components/home/hero";
import Statement from "@/components/home/statement";
import Glance from "@/components/home/glance";
import Spotlight from "@/components/home/spotlight";
import PartnersField from "@/components/home/partners-field";
import Gallery from "@/components/home/gallery";
import People from "@/components/home/people";
import FieldNotes from "@/components/home/field-notes";
import FeaturedEvent from "@/components/home/featured-event";
import FoodNumbers from "@/components/home/food-numbers";
import GlobalGoals from "@/components/home/global-goals";
import { getHeroSlides, getSiteStats } from "@/lib/content/server";
import { getEvents } from "@/lib/content/events-server";
import { getStories } from "@/lib/content/stories-server";
import { isUpcoming } from "@/lib/content/events";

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
  const [heroSlides, stats, events, stories] = await Promise.all([getHeroSlides(), getSiteStats(), getEvents(), getStories()]);
  const featured = events.filter((e) => e.featured && isUpcoming(e)).sort((a, b) => a.start.localeCompare(b.start))[0] ?? null;

  return (
    <>
      <Navbar />
      <main id="main">
        <Hero slides={heroSlides} />
        <FeaturedEvent event={featured} />
        <Statement />
        <Glance />
        <FoodNumbers />
        <Spotlight spotlights={stories.spotlights} />
        <PartnersField />
        <GlobalGoals />
        <Gallery tone="paper" />
        <People stats={stats} />
        <FieldNotes notes={stories.news} />
      </main>
      <Footer />
    </>
  );
}
