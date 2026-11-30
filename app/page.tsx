import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import Hero from "@/components/home/hero";
import Statement from "@/components/home/statement";
import Glance from "@/components/home/glance";
import FarmStory from "@/components/home/farm-story";
import PartnersField from "@/components/home/partners-field";
import Gallery from "@/components/home/gallery";
import People from "@/components/home/people";
import FieldNotes from "@/components/home/field-notes";
import { getHeroSlides, getSiteStats } from "@/lib/content/server";

// Refresh at most every five minutes; the admin also refreshes it on save.
export const revalidate = 300;

export default async function Home() {
  const [heroSlides, stats] = await Promise.all([getHeroSlides(), getSiteStats()]);

  return (
    <>
      <Navbar />
      <main id="main">
        <Hero slides={heroSlides} />
        <Statement />
        <Glance />
        <FarmStory />
        <PartnersField />
        <Gallery />
        <People stats={stats} />
        <FieldNotes />
      </main>
      <Footer />
    </>
  );
}
