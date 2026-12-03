"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { Spotlight as SpotlightItem } from "@/lib/content/field";

/**
 * Spotlight: the Centre's current initiatives. On large screens the cards
 * move sideways as the page scrolls down; on phones they stack.
 */
export default function Spotlight({ spotlights }: { spotlights: SpotlightItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const n = spotlights.length;
  const x = useTransform(scrollYProgress, [0.05, 0.95], ["0%", `-${((n - 1) * 100) / n}%`]);
  const bar = useTransform(scrollYProgress, [0.05, 0.95], ["0%", "100%"]);

  return (
    <section aria-labelledby="spotlight" className="bg-forest text-white">
      <div className="shell flex flex-col gap-5 pb-10 pt-24 sm:pt-28 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[0.95rem] font-medium text-lime">Spotlight</p>
          <h2 id="spotlight" className="display mt-3 max-w-3xl text-[clamp(2.25rem,4.8vw,4.25rem)]">
            What we are working on
          </h2>
        </div>
        <p className="max-w-md text-[1.0625rem] leading-relaxed text-white/70">
          Initiatives from the farm, the laboratory and the classroom.
        </p>
      </div>

      {/* Large screens: cards move sideways while the page scrolls */}
      <div ref={ref} className="relative hidden lg:block" style={{ height: `${n * 80}vh` }}>
        <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
          <motion.ol style={{ x, width: `${n * 100}vw` }} className="flex h-[76vh]">
            {spotlights.map((s, i) => (
              <li key={s.title} className="relative h-full w-screen px-[var(--gutter)]">
                <div className="relative mx-auto grid h-full max-w-[84rem] grid-cols-12 overflow-hidden rounded-[28px] bg-white/[0.04] ring-1 ring-white/10">
                  <div className="relative col-span-7 h-full">
                    <Image quality={90} src={s.image} alt={s.alt} fill sizes="55vw" className="object-cover" />
                  </div>
                  <div className="col-span-5 flex flex-col justify-between p-10 xl:p-12">
                    <p className="font-display text-[1rem] font-bold text-lime">
                      {String(i + 1).padStart(2, "0")} <span className="text-white/40">/ {String(n).padStart(2, "0")}</span>
                    </p>
                    <div>
                      <p className="text-[0.95rem] font-medium text-white/60">{s.label}</p>
                      <h3 className="display mt-3 text-[clamp(2rem,3vw,3rem)]">{s.title}</h3>
                      <p className="mt-5 text-[1.0625rem] leading-relaxed text-white/75">{s.body}</p>
                      <Link href={s.href} className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-lime px-6 font-semibold text-ink transition-transform hover:-translate-y-0.5">
                        {s.cta} <ArrowUpRight className="size-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </motion.ol>
          <div className="shell mt-6">
            <div className="h-[3px] overflow-hidden rounded-full bg-white/15">
              <motion.div style={{ width: bar }} className="h-full bg-lime" />
            </div>
          </div>
        </div>
      </div>

      {/* Phones and tablets */}
      <ol className="shell space-y-4 pb-24 lg:hidden">
        {spotlights.map((s) => (
          <li key={s.title} className="overflow-hidden rounded-[24px] bg-white/[0.05] ring-1 ring-white/10">
            <div className="relative aspect-[16/10]">
              <Image quality={90} src={s.image} alt={s.alt} fill sizes="100vw" className="object-cover" />
            </div>
            <div className="p-6">
              <p className="text-[0.875rem] font-medium text-lime">{s.label}</p>
              <h3 className="display mt-2 text-[1.6rem]">{s.title}</h3>
              <p className="mt-2 text-[0.975rem] leading-relaxed text-white/75">{s.body}</p>
              <Link href={s.href} className="mt-5 inline-flex items-center gap-1.5 font-semibold text-lime">
                {s.cta} <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
