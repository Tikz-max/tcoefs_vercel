import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { ArrowUpRight } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { VideoGrid } from "@/components/site/video-grid";
import { getVideos } from "@/lib/content/youtube";
import { YOUTUBE_CHANNEL } from "@/lib/content/videos";

export const revalidate = 3600;

export const metadata: Metadata = pageMeta({
  path: "/videos",
  title: "Videos",
  description:
    "Films of the TETFund Centre of Excellence in Food Security at work: lectures, livestock breeding training, field work and partnerships.",
});

export default async function VideosPage() {
  const videos = await getVideos();
  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero
          crumbs={[{ label: "News and events", href: "/news/newsletters-events" }, { label: "Videos" }]}
          title="Videos"
          lede="Lectures, training sessions, field work and partner visits, from the Centre's YouTube channel."
          image="/field/lai-demo.webp"
          imageAlt="A facilitator preparing equipment at an outdoor training demonstration"
          imagePosition="center 40%"
        >
          <a href={YOUTUBE_CHANNEL} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex h-12 items-center gap-2 self-start rounded-[3px] bg-white px-7 text-[0.975rem] font-semibold text-ink">
            Subscribe on YouTube <ArrowUpRight className="size-4" />
          </a>
        </PageHero>
        <section className="bg-mist py-16 sm:py-24">
          <div className="shell">
            <VideoGrid videos={videos} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
