"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";

function Word({ word, range, progress }: { word: string; range: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <motion.span style={{ opacity }} className="mr-[0.25em] inline-block">
      {word}
    </motion.span>
  );
}

/** One statement whose words darken as it passes through the screen. */
export default function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const text =
    "In little more than a year the Centre turned idle land into a working farm, sold its first 1,550 broilers, put the money back into crops, and began breeding better sheep and goats with partners from Plateau State and the United States.";
  const words = text.split(" ");
  return (
    <section aria-label="The Centre in brief" className="bg-mist">
      <div className="shell py-24 sm:py-32 lg:py-40">
        <p ref={ref} className="max-w-6xl font-display text-[clamp(1.75rem,3.5vw,3.25rem)] font-semibold leading-[1.15] tracking-[-0.03em] text-ink">
          <span className="sr-only">{text}</span>
          <span aria-hidden="true">
            {words.map((w, k) => (
              <Word key={k} word={w} progress={scrollYProgress} range={[k / words.length, (k + 1) / words.length]} />
            ))}
          </span>
        </p>
      </div>
    </section>
  );
}
