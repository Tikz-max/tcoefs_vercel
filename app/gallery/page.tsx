import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import Gallery from "@/components/home/gallery";
import photos from "@/lib/content/gallery.json";

export const metadata: Metadata = pageMeta({
  path: "/gallery",
  title: "Photo Gallery",
  description:
    "Photographs of the TETFund Centre of Excellence in Food Security at work: the research farm, sheep and goat programme, laboratories, training, students and partners, 2025 to 2026.",
});

export default function GalleryPage() {
  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero
          crumbs={[{ label: "News and events", href: "/news/newsletters-events" }, { label: "Photo gallery" }]}
          title="Our work in photographs"
          lede="The farm, the herds, the laboratories, the classrooms and the people we work with, from August 2025 to November 2026."
          image="/field/dairy-visit.webp"
          imageAlt="Students from the Faculties of Agriculture and Veterinary Medicine, affiliated with the Centre, in the Arla Dano milking parlour"
          imagePosition="center 35%"
          meta={[`${photos.length} photographs`, "Filter by theme", "Tap to view full screen"]}
        />
        <Gallery title="Browse by theme" kicker="All photographs" page={24} tone="paper" />
      </main>
      <Footer />
    </>
  );
}
