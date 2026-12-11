"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";

function Word({ word, range, progress, bold }: { word: string; range: [number, number]; progress: MotionValue<number>; bold?: boolean }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <motion.span style={{ opacity }} className={`mr-[0.25em] inline-block ${bold ? "font-bold" : ""}`}>
      {word}
    </motion.span>
  );
}

/** The Centre's motto, whose words darken as it passes through the screen. */
export default function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.5"] });
  const text = "Feeding the future through knowledge and innovation";
  const words = text.split(" ");
  return (
    <section aria-label="Our motto" className="bg-mist">
      <div className="shell py-28 text-center sm:py-36 lg:py-44">
        <p ref={ref} className="display title-caps mx-auto max-w-5xl text-[clamp(2rem,4.6vw,3.75rem)] text-forest">
          <span className="sr-only">{text}</span>
          <span aria-hidden="true">
            {words.map((w, k) => (
              <Word key={k} word={w} bold={k < 3} progress={scrollYProgress} range={[k / words.length, (k + 1) / words.length]} />
            ))}
          </span>
        </p>
        <p className="mt-8 text-[1.0625rem] text-stone">
          Research, postgraduate training and enterprise for food security at the University of Jos.
        </p>
      </div>
    </section>
  );
}
