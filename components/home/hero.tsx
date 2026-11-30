"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowDown } from "lucide-react";
import { SafeImage } from "@/components/site/safe-image";
import { Kinetic } from "@/components/site/fx";
import type { HeroSlideView } from "@/lib/content/defaults";

/**
 * Full-screen opening. The photographs are managed in Admin > Homepage
 * Pictures; each slowly settles while it is shown.
 */
export default function Hero({ slides }: { slides: HeroSlideView[] }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setCurrent((p) => (p + 1) % slides.length), 7500);
    return () => clearTimeout(id);
  }, [current, paused, slides.length]);

  const slide = slides[current];

  return (
    <section className="relative isolate h-[100svh] min-h-[38rem] overflow-hidden bg-forest text-white">
      {slides.map((s, i) => (
        <div
          key={`${s.src}-${i}`}
          className={`absolute inset-0 -z-10 transition-opacity duration-[1400ms] motion-reduce:transition-none ${i === current ? "opacity-100" : "opacity-0"}`}
        >
          <SafeImage
            src={s.src}
            alt={i === current ? s.alt : ""}
            fill
            priority={i === 0}
            sizes="100vw"
            className={`object-cover ${i === current ? "animate-[settle_9s_ease-out_forwards]" : ""} motion-reduce:animate-none`}
          />
        </div>
      ))}
      <style>{`@keyframes settle{from{transform:scale(1.12)}to{transform:scale(1)}}`}</style>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/25 to-black/20" />

      <div className="shell flex h-full flex-col justify-end pb-14 sm:pb-20">
        <p className="text-[0.95rem] font-medium text-lime">
          TETFund Centre of Excellence in Food Security, University of Jos
        </p>
        <Kinetic
          text="Where Nigeria's next harvest is researched"
          className="mt-4 max-w-5xl text-[clamp(2.75rem,7.2vw,7rem)] font-bold leading-[0.95] tracking-[-0.045em]"
        />
        <div className="mt-10 grid gap-8 border-t border-white/25 pt-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <p className="max-w-xl text-[1.0625rem] leading-relaxed text-white/80">
              Research, training and enterprise on the Jos Plateau, from seed and soil to sheep,
              goats and the market.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="#our-work" className="inline-flex h-12 items-center rounded-full bg-lime px-7 text-[0.975rem] font-semibold text-ink transition-transform hover:-translate-y-0.5">
                See our work
              </Link>
              <Link href="/programmes/postgraduate" className="inline-flex h-12 items-center rounded-full border border-white/35 px-7 text-[0.975rem] font-semibold text-white transition-colors hover:bg-white/10">
                Study with us
              </Link>
            </div>
          </div>
          <div className="flex items-center justify-between gap-6 text-[0.875rem] text-white/75 lg:col-span-6 lg:justify-end">
            <span aria-live="polite" className="max-w-xs">{slide?.caption || slide?.alt}</span>
            {slides.length > 1 && (
              <span className="flex gap-1" role="group" aria-label="Photographs">
                {slides.map((s, i) => (
                  <button
                    key={`${s.src}-dot-${i}`}
                    type="button"
                    aria-label={`Show photograph ${i + 1} of ${slides.length}`}
                    aria-current={i === current}
                    onClick={() => {
                      setCurrent(i);
                      setPaused(true);
                    }}
                    className="grid h-8 w-8 place-items-center"
                  >
                    <span className={`h-[3px] w-full rounded-full transition-colors ${i === current ? "bg-white" : "bg-white/35 hover:bg-white/60"}`} />
                  </button>
                ))}
              </span>
            )}
            <ArrowDown aria-hidden="true" className="hidden size-5 animate-bounce motion-reduce:animate-none sm:block" />
          </div>
        </div>
      </div>
    </section>
  );
}
