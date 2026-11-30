"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SafeImage } from "@/components/site/safe-image";
import type { HeroSlideView } from "@/lib/content/defaults";
import { ledger } from "@/lib/content/field";

/**
 * Homepage opening: a plain statement of what the Centre does beside one of
 * its own photographs (the pictures are managed in Admin > Homepage Pictures),
 * then a dated ledger of what it has done.
 */
export default function Hero({ slides }: { slides: HeroSlideView[] }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setCurrent((p) => (p + 1) % slides.length), 8000);
    return () => clearTimeout(id);
  }, [current, paused, slides.length]);

  const slide = slides[current];

  return (
    <section className="bg-paper">
      <div className="relative">
        {/* Photograph, full width */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-mist sm:aspect-[16/9] lg:aspect-auto lg:h-[min(46rem,calc(100svh-5rem))] lg:min-h-[36rem]">
          {slides.map((s, i) => (
            <SafeImage
              key={`${s.src}-${i}`}
              src={s.src}
              alt={i === current ? s.alt : ""}
              fill
              priority={i === 0}
              sizes="100vw"
              className={`object-cover transition-opacity duration-1000 motion-reduce:transition-none ${
                i === current ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}
        </div>

        {/* Statement panel: solid brand green over the photograph on large screens */}
        <div className="lg:absolute lg:inset-x-0 lg:bottom-0">
          <div className="shell lg:flex lg:items-end">
            <div className="-mx-[var(--gutter)] bg-forest px-[var(--gutter)] py-9 text-white sm:py-11 lg:mx-0 lg:max-w-[40rem] lg:px-11 lg:py-12">
              <p className="text-[0.9375rem] font-medium text-wheat">
                TETFund Centre of Excellence in Food Security, University of Jos
              </p>
              <h1 className="mt-4 font-display text-[clamp(2.1rem,4.2vw,3.5rem)] font-medium leading-[1.04] tracking-[-0.03em]">
                We turn agricultural research into food, skills and income on
                the Jos Plateau.
              </h1>
              <p className="mt-5 text-[1.0625rem] leading-relaxed text-white/80">
                A research and demonstration farm, a sheep and goat genetics
                programme, postgraduate degrees and practical short courses.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/partnerships"
                  className="inline-flex h-12 items-center rounded bg-wheat px-6 text-[0.9375rem] font-semibold text-ink transition-colors hover:bg-[#e8b53c]"
                >
                  Partner with the Centre
                </Link>
                <Link
                  href="/programmes/postgraduate"
                  className="inline-flex h-12 items-center rounded border border-white/40 px-6 text-[0.9375rem] font-semibold text-white transition-colors hover:border-white"
                >
                  Study with us
                </Link>
              </div>
            </div>
            <p className="hidden lg:ml-auto lg:block lg:max-w-xs lg:pb-6 lg:pl-8">
              <span className="block rounded bg-ink/60 px-3 py-2 text-[0.8125rem] leading-snug text-white backdrop-blur-sm" aria-live="polite">
                {slide?.caption || slide?.alt}
              </span>
            </p>
          </div>
        </div>

        {slides.length > 1 && (
          <div className="absolute right-[var(--gutter)] top-4 flex gap-1 rounded bg-ink/45 px-1.5 backdrop-blur-sm lg:top-6" role="group" aria-label="Photographs">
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
                className="grid h-8 w-7 place-items-center"
              >
                <span className={`h-[3px] w-full rounded-full ${i === current ? "bg-white" : "bg-white/40 hover:bg-white/70"}`} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Ledger: what the Centre has done, with dates */}
      <div className="shell pb-14 pt-12 sm:pb-20 sm:pt-16">
        <h2 className="sr-only">Recent results</h2>
        <dl className="grid border-t border-ink/80 sm:grid-cols-2 lg:grid-cols-4">
          {ledger.map((item, i) => (
            <div
              key={item.figure}
              className={`border-b border-line py-5 sm:py-6 lg:border-b-0 lg:pr-8 ${
                i > 0 ? "lg:border-l lg:pl-8" : ""
              } ${i % 2 === 1 ? "sm:border-l sm:pl-6 lg:pl-8" : "sm:pr-6"}`}
            >
              <dt className="text-[0.8125rem] text-stone">{item.when}</dt>
              <dd className="mt-2 text-[0.9375rem] leading-snug text-ink">
                <span className="mr-1.5 font-display text-[1.75rem] leading-none tracking-[-0.01em] text-forest">
                  {item.figure}
                </span>
                {item.text}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
