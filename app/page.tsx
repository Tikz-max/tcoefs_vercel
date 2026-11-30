import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import Hero from "@/components/home/hero";
import PartnersStrip from "@/components/home/partners-strip";
import Director from "@/components/home/director";
import About from "@/components/home/about";
import Programmes from "@/components/home/programmes";
import Film from "@/components/home/film";
import Research from "@/components/home/research";
import Spotlights from "@/components/home/spotlights";
import News, { type NewsItem } from "@/components/home/news";
import Bulletin from "@/components/home/bulletin";
import Faq from "@/components/home/faq";
import FarmStory from "@/components/home/farm-story";
import Livestock from "@/components/home/livestock";
import Training from "@/components/home/training";
import FieldNotes from "@/components/home/field-notes";
import { getHeroSlides, getSiteStats } from "@/lib/content/server";

// Refresh at most every five minutes; the admin also refreshes it on save.
export const revalidate = 300;

async function getLatestNews(): Promise<NewsItem[]> {
  try {
    const res = await fetch("https://blog.tcoefs-unijos.org/api/latest-news", {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (!data.success || !Array.isArray(data.articles)) return [];
    return data.articles.map((article: any) => ({
      id: article.id,
      category: article.category || "News",
      title: article.title,
      excerpt: article.excerpt || "",
      date: article.date || "",
      image: article.image || "/hero/compressed/2.jpg",
      readTime: article.readTime || "5 min read",
      url: article.url,
    }));
  } catch (error) {
    console.error("Error fetching latest news:", error);
    return [];
  }
}

export default async function Home() {
  const [news, heroSlides, stats] = await Promise.all([
    getLatestNews(),
    getHeroSlides(),
    getSiteStats(),
  ]);

  return (
    <>
      <Navbar />
      <main id="main">
        <Hero slides={heroSlides} />
        <FarmStory />
        <Livestock />
        <Training />
        <FieldNotes />
        <About stats={stats} />
        <Director />
        <Programmes />
        <Research />
        <Film />
        <Spotlights />
        <News items={news} />
        <Bulletin />
        <PartnersStrip />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
