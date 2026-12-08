import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const cards = [
  {
    kicker: "Research farm",
    date: "May 2026",
    title: "A research farm of ten plots, planted from certified seed",
    text: "Nearly five hectares of research and demonstration land, with crop and poultry enterprises that earn income for the Centre.",
    image: "/field/planting-2026-rows.webp",
    alt: "The planting team working along ridged rows on the research farm",
    href: "/enterprise-demonstration",
  },
  {
    kicker: "Postgraduate study",
    date: "2026",
    title: "Master's programmes running, with students now in examinations",
    text: "MSc programmes across four clusters, from food security to climate change. PhD programmes open once accredited.",
    image: "/field/lab-microscope.webp",
    alt: "A trainee looking into a microscope",
    href: "/programmes/postgraduate",
  },
  {
    kicker: "Livestock genetics",
    date: "October 2026",
    title: "Ouda, Balami, Red Sokoto and Sahel ewes selected for breed improvement",
    text: "Plateau is the pilot state, chosen from five, for the small ruminant breed improvement programme.",
    image: "/field/sheep-weighing.webp",
    alt: "A ewe being weighed during selection for breed improvement",
    href: "/programmes/sheep-goat-breeding",
  },
];

const ways = [
  {
    title: "Research and innovation",
    text: "Climate-smart farming, livestock genetics, seed systems, food economics and post-harvest losses, tested on our own farm and herds.",
    href: "/programmes/research-innovation",
  },
  {
    title: "Postgraduate study",
    text: "Master's (MSc) programmes running across four clusters. PhD programmes open once accredited.",
    href: "/programmes/postgraduate",
  },
  {
    title: "Short courses and extension",
    text: "Two-week practical courses in post-harvest handling, animal products and livestock breeding, for farmers, students and professionals.",
    href: "/programmes/training-extension",
  },
];

/** Highlights (after fao.org's opening card row) and the three ways into the work. */
export default function Highlights() {
  return (
    <section id="our-work" aria-labelledby="highlights-title" className="scroll-mt-28 bg-white py-14 sm:py-16">
      <div className="shell">
        <h2 id="highlights-title" className="rule-label">Highlights</h2>
        <ul className="mt-6 grid gap-x-8 gap-y-10 md:grid-cols-3">
          {cards.map((c) => (
            <li key={c.title}>
              <Link href={c.href} className="group block">
                <span className="relative block aspect-[3/2] overflow-hidden bg-mist">
                  <Image
                    src={c.image}
                    alt={c.alt}
                    fill
                    sizes="(min-width:768px) 33vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </span>
                <span className="mt-4 flex items-center gap-2 text-stone">
                  <span className="kicker">{c.kicker}</span>
                  <span aria-hidden="true" className="h-3 w-px bg-line" />
                  <span className="text-[0.8125rem]">{c.date}</span>
                </span>
                <span className="mt-2 block text-[1.1875rem] leading-snug text-pine group-hover:underline">{c.title}</span>
                <span className="mt-2 block text-[0.9375rem] leading-relaxed text-stone">{c.text}</span>
              </Link>
            </li>
          ))}
        </ul>

        <h2 className="rule-label mt-16">Three ways into the work</h2>
        <ul className="mt-6 grid gap-x-8 gap-y-8 md:grid-cols-3">
          {ways.map((w) => (
            <li key={w.title} className="border-l-2 border-pine pl-5">
              <h3 className="text-[1.25rem] font-light text-ink">{w.title}</h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-stone">{w.text}</p>
              <Link href={w.href} className="mt-3 inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-pine hover:underline">
                Find out more <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
