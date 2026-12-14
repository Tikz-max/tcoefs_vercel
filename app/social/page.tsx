import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Image from "next/image";
import { ArrowUpRight, Facebook, Instagram, Linkedin, Play, Youtube } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { FacebookFeed } from "@/components/site/facebook-feed";
import { getVideos } from "@/lib/content/youtube";
import { socials } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = pageMeta({
  path: "/social",
  title: "Social Media",
  description:
    "Follow the TETFund Centre of Excellence in Food Security, University of Jos, on Facebook, YouTube, LinkedIn and Instagram.",
});

const ICONS = { Facebook, YouTube: Youtube, LinkedIn: Linkedin, Instagram } as const;
const NOTES: Record<string, string> = {
  Facebook: "Daily news and photographs",
  YouTube: "Films of our work",
  LinkedIn: "News for partners",
  Instagram: "Photographs and short videos",
};

export default async function SocialPage() {
  const videos = (await getVideos()).slice(0, 4);

  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero
          crumbs={[{ label: "News and events", href: "/news/newsletters-events" }, { label: "Social media" }]}
          title="Follow our work"
          lede="The latest from the Centre as it happens, from our Facebook page and YouTube channel."
          image="/hero/slides/world-food-day-hall.webp"
          imageAlt="A packed hall at Plateau State's World Food Day celebration"
          imagePosition="center 45%"
        />

        <section className="bg-mist py-16 sm:py-24">
          <div className="shell">
            {/* Follow cards */}
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {socials.map((s) => {
                const Icon = ICONS[s.label as keyof typeof ICONS] ?? ArrowUpRight;
                return (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex h-full items-center gap-4 rounded-[8px] border border-black/[0.06] bg-white p-5 transition-transform duration-300 hover:-translate-y-1"
                    >
                      <span className="grid size-12 shrink-0 place-items-center rounded-[8px] bg-forest text-lime transition-colors group-hover:bg-lime group-hover:text-ink">
                        <Icon className="size-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-1 font-display text-[1.1rem] font-bold tracking-[-0.02em] text-ink">
                          {s.label} <ArrowUpRight className="size-4 text-stone transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </span>
                        <span className="block truncate text-[0.85rem] text-stone">{NOTES[s.label] ?? s.handle}</span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>

            <div className="mt-12 grid gap-10 lg:grid-cols-12">
              {/* Facebook timeline */}
              <div className="lg:col-span-5">
                <h2 className="display text-[clamp(1.75rem,3vw,2.5rem)] text-ink">On Facebook</h2>
                <p className="mt-2 text-[0.975rem] text-stone">Our latest posts, updated automatically. Scroll inside the box to see more.</p>
                <div className="mt-6">
                  <FacebookFeed />
                </div>
              </div>

              {/* YouTube */}
              <div className="lg:col-span-7">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h2 className="display text-[clamp(1.75rem,3vw,2.5rem)] text-ink">On YouTube</h2>
                    <p className="mt-2 text-[0.975rem] text-stone">Recent films from our channel.</p>
                  </div>
                  <a href="/videos" className="shrink-0 text-[0.95rem] font-semibold text-pine underline-offset-4 hover:underline">
                    All videos
                  </a>
                </div>
                <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                  {videos.map((v) => (
                    <li key={v.id}>
                      <a
                        href={`https://www.youtube.com/watch?v=${v.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block overflow-hidden rounded-[6px] border border-black/[0.06] bg-white"
                      >
                        <span className="relative block aspect-video bg-forest">
                          <Image src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" fill unoptimized sizes="(min-width:1024px) 28vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                          <span className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-lime text-ink transition-transform group-hover:scale-110">
                            <Play className="ml-0.5 size-5" />
                          </span>
                        </span>
                        <span className="block p-4">
                          {v.date && <span className="text-[0.8rem] font-medium text-pine">{v.date}</span>}
                          <span className="mt-1 line-clamp-2 block font-display text-[1.02rem] font-bold leading-snug tracking-[-0.01em] text-ink">{v.title}</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
                <a
                  href={socials.find((s) => s.label === "YouTube")?.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex h-12 items-center gap-2 rounded-[4px] bg-forest px-6 font-semibold text-white transition-colors hover:bg-leaf"
                >
                  <Youtube className="size-5 text-lime" /> Subscribe on YouTube
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
