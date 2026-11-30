"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { farmStory } from "@/lib/content/field";

/**
 * "From idle land to a working farm". On large screens the chapters move
 * sideways while the page scrolls down; on phones and tablets they stack.
 */
export default function FarmStory() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const n = farmStory.length;
  const x = useTransform(scrollYProgress, [0.08, 0.92], ["0%", `-${((n - 1) * 100) / n}%`]);
  const bar = useTransform(scrollYProgress, [0.08, 0.92], ["0%", "100%"]);

  return (
    <section aria-labelledby="farm-story" className="bg-forest text-white">
      <div className="shell pb-10 pt-24 sm:pt-28">
        <p className="text-[0.95rem] font-medium text-lime">2025 to 2026</p>
        <h2 id="farm-story" className="display mt-3 max-w-4xl text-[clamp(2.25rem,4.8vw,4.25rem)]">
          From idle land to a working farm
        </h2>
        <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-white/70">
          Each step was paid for by the one before it. Scroll to follow the story.
        </p>
      </div>

      {/* Large screens: sideways chapters */}
      <div ref={ref} className="relative hidden lg:block" style={{ height: `${n * 85}vh` }}>
        <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
          <motion.div style={{ x, width: `${n * 100}vw` }} className="flex h-[78vh]">
            {farmStory.map((s, i) => (
              <div key={s.when} className="relative h-full w-screen px-[var(--gutter)]">
                <div className="relative mx-auto h-full max-w-[84rem] overflow-hidden rounded-[28px]">
                  <Image src={s.image} alt={s.alt} fill sizes="90vw" className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent" />
                  <div className="absolute bottom-14 left-12 max-w-xl">
                    <p className="text-[0.95rem] font-medium text-lime">
                      Chapter {i + 1} of {n}: {s.when}
                    </p>
                    <h3 className="display mt-3 text-[clamp(2rem,3.4vw,3.25rem)]">{s.title}</h3>
                    <p className="mt-4 text-[1.0625rem] leading-relaxed text-white/80">{s.body}</p>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
          <div className="shell mt-6">
            <div className="h-[3px] overflow-hidden rounded-full bg-white/15">
              <motion.div style={{ width: bar }} className="h-full bg-lime" />
            </div>
          </div>
        </div>
      </div>

      {/* Phones and tablets */}
      <ol className="shell space-y-4 pb-24 lg:hidden">
        {farmStory.map((s, i) => (
          <li key={s.when} className="relative aspect-[4/5] overflow-hidden rounded-[24px] sm:aspect-[16/10]">
            <Image src={s.image} alt={s.alt} fill sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
            <div className="absolute inset-x-5 bottom-5 sm:inset-x-8 sm:bottom-8">
              <p className="text-[0.875rem] font-medium text-lime">
                {i + 1}. {s.when}
              </p>
              <h3 className="display mt-1 text-[1.6rem]">{s.title}</h3>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-white/80">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
