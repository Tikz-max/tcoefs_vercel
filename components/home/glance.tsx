"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { CountUp, FadeUp } from "@/components/site/fx";
import { CapsTitle } from "@/components/site/ui";

const programmes = [
  {
    title: "Research and innovation",
    text: "Climate-smart farming, livestock genetics, seed systems, food economics and post-harvest losses, tested on our own farm and herds.",
    image: "/field/farm-evaluation-plants.webp",
    alt: "TETFund evaluators examining crops on the research farm",
    href: "/programmes/research-innovation",
  },
  {
    title: "Postgraduate study",
    text: "Master's (MSc) programmes running across four clusters, with students now in examinations. PhD programmes open once accredited.",
    image: "/field/lab-microscope.webp",
    alt: "A trainee looking into a microscope",
    href: "/programmes/postgraduate",
  },
  {
    title: "Short courses and extension",
    text: "Two-week practical courses in post-harvest handling, animal products and livestock breeding, open to farmers, students and professionals.",
    image: "/field/postharvest-sorting.webp",
    alt: "Participants sorting tomatoes and peppers on a training table",
    href: "/programmes/training-extension",
  },
];

const tile = "overflow-hidden rounded-[8px]";

/** "Our work at a glance": photographs and dated results as tiles, then the programmes. */
export default function Glance() {
  const [active, setActive] = useState(0);
  const p = programmes[active];

  return (
    <section id="our-work" aria-labelledby="glance-title" className="scroll-mt-20 bg-mist pb-24 sm:pb-32">
      <div className="shell">
        <FadeUp>
          <h2 id="glance-title" className="display title-caps display-lg max-w-3xl text-forest">
            <CapsTitle text="Our work *at a glance*" />
          </h2>
        </FadeUp>

        <div className="mt-10 grid gap-4 lg:grid-cols-12 lg:grid-rows-[15rem_15rem]">
          <FadeUp className="lg:col-span-7 lg:row-span-2">
            <Link href="/enterprise-demonstration" className={`${tile} group relative block h-80 text-white lg:h-full`}>
              <Image src="/field/planting-2026-rows.webp" alt="The planting team working along ridged rows on the research farm" fill sizes="(min-width:1024px) 58vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <div className="absolute inset-x-6 bottom-6 sm:inset-x-8 sm:bottom-8">
                <span className="rounded-full bg-white/15 px-3 py-1 text-[0.8rem] backdrop-blur">26 May 2026</span>
                <p className="display mt-3 max-w-lg text-[clamp(1.6rem,2.6vw,2.25rem)]">A research farm of ten plots, planted from certified seed</p>
              </div>
              <ArrowUpRight className="absolute right-6 top-6 size-7 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" />
            </Link>
          </FadeUp>

          <FadeUp delay={0.06} className="lg:col-span-3">
            <div className={`${tile} flex h-full min-h-[11rem] lg:min-h-0 flex-col justify-between bg-lime p-6 text-ink`}>
              <p className="text-[0.85rem] font-semibold">Postgraduate</p>
              <div>
                <p className="font-display text-[2.6rem] font-bold leading-none tracking-[-0.045em]">MSc</p>
                <p className="mt-2 text-[0.95rem] font-medium">programmes running, with students now in examinations</p>
              </div>
            </div>
          </FadeUp>
          <FadeUp delay={0.12} className="lg:col-span-2">
            <div className={`${tile} flex h-full min-h-[11rem] lg:min-h-0 flex-col justify-between bg-forest p-6 text-white`}>
              <p className="text-[0.85rem] text-white/60">Nearly</p>
              <div>
                <CountUp to={5} suffix=" ha" className="block text-[2.75rem] font-bold leading-none tracking-[-0.045em] text-lime" />
                <p className="mt-2 text-[0.9rem] text-white/80">of research and demonstration land, 2026</p>
              </div>
            </div>
          </FadeUp>
          <FadeUp delay={0.18} className="lg:col-span-3">
            <div className={`${tile} relative h-full min-h-[11rem] lg:min-h-0`}>
              <Image src="/field/sheep-weighing.webp" alt="A ewe being weighed during selection for breed improvement" fill sizes="(min-width:1024px) 25vw, 100vw" className="object-cover" />
              <span className="absolute bottom-4 left-4 right-4 rounded-[8px] bg-white/90 px-3 py-2 text-[0.82rem] font-medium text-ink backdrop-blur">Ouda, Balami, Red Sokoto and Sahel ewes selected, October 2026</span>
            </div>
          </FadeUp>
          <FadeUp delay={0.24} className="lg:col-span-2">
            <div className={`${tile} flex h-full min-h-[11rem] lg:min-h-0 flex-col justify-between border border-black/[0.06] bg-white p-6`}>
              <p className="text-[0.85rem] text-stone">Small ruminant programme</p>
              <div>
                <p className="font-display text-[2.75rem] font-bold leading-none tracking-[-0.045em] text-pine">1 of 5</p>
                <p className="mt-2 text-[0.9rem] text-stone">states, with Plateau chosen as the pilot</p>
              </div>
            </div>
          </FadeUp>
        </div>

        {/* Programmes: choose one to see it */}
        <FadeUp className="mt-4">
          <div className={`${tile} grid border border-black/[0.06] bg-white lg:grid-cols-2`}>
            <div className="flex flex-col p-7 sm:p-10">
              <h3 className="display text-[clamp(1.75rem,3vw,2.5rem)] text-ink">Three ways into the work</h3>
              <div role="tablist" aria-label="Programmes" className="mt-7 flex flex-col gap-2">
                {programmes.map((q, n) => (
                  <button
                    key={q.title}
                    role="tab"
                    aria-selected={n === active}
                    onClick={() => setActive(n)}
                    onMouseEnter={() => setActive(n)}
                    className={`rounded-[8px] px-5 py-4 text-left transition-colors ${n === active ? "bg-forest text-white" : "bg-mist text-ink hover:bg-[#e7ebe4]"}`}
                  >
                    <span className="block font-display text-[1.2rem] font-bold tracking-[-0.02em]">{q.title}</span>
                    <AnimatePresence initial={false}>
                      {n === active && (
                        <motion.span
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="block overflow-hidden text-[0.95rem] leading-relaxed text-white/75"
                        >
                          <span className="block pt-1.5">{q.text}</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                ))}
              </div>
              <Link href={p.href} className="mt-6 inline-flex items-center gap-1.5 self-start text-[0.975rem] font-semibold text-pine">
                Go to {p.title.toLowerCase()} <ArrowUpRight className="size-4" />
              </Link>
            </div>
            <div className="relative min-h-[18rem] lg:min-h-full">
              <AnimatePresence mode="popLayout">
                <motion.div key={p.image} initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} className="absolute inset-0">
                  <Image src={p.image} alt={p.alt} fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
