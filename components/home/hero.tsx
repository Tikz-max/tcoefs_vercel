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
      <div className="shell grid gap-y-8 pt-10 sm:pt-14 lg:grid-cols-12 lg:gap-x-10 lg:pt-16">
        <div className="flex flex-col justify-center lg:col-span-5 lg:py-10">
          <p className="text-[0.9375rem] font-medium text-pine">
            TETFund Centre of Excellence in Food Security, University of Jos
          </p>
          <h1 className="display mt-5 text-[clamp(2.35rem,5.2vw,4.25rem)] leading-[1.02] tracking-[-0.02em] text-ink">
            We turn agricultural research into food, skills and income on the
            Jos Plateau.
          </h1>
          <p className="mt-6 max-w-[34rem] text-[1.0625rem] leading-relaxed text-stone">
            A research and demonstration farm, a sheep and goat genetics
            programme, postgraduate degrees and practical short courses, run
            with farmers, government and international partners.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/partnerships"
              className="inline-flex h-12 items-center rounded-md bg-forest px-6 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-leaf"
            >
              Partner with the Centre
            </Link>
            <Link
              href="/programmes/postgraduate"
              className="inline-flex h-12 items-center rounded-md border border-[#c6cdc4] px-6 text-[0.9375rem] font-semibold text-ink transition-colors hover:border-ink"
            >
              Study with us
            </Link>
          </div>
        </div>

        <figure className="relative -mx-[var(--gutter)] lg:col-span-7 lg:mx-0 lg:-mr-[max(var(--gutter),calc((100vw-84rem)/2+var(--gutter)))]">
          <div className="relative aspect-[4/3] overflow-hidden bg-mist sm:aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[36rem] lg:rounded-l-md">
            {slides.map((s, i) => (
              <SafeImage
                key={`${s.src}-${i}`}
                src={s.src}
                alt={i === current ? s.alt : ""}
                fill
                priority={i === 0}
                sizes="(min-width: 1024px) 60vw, 100vw"
                className={`object-cover transition-opacity duration-1000 motion-reduce:transition-none ${
                  i === current ? "opacity-100" : "opacity-0"
                }`}
              />
            ))}
          </div>
          <figcaption className="flex items-start justify-between gap-4 px-[var(--gutter)] pt-3 lg:px-0">
            <span className="text-[0.8125rem] leading-snug text-stone" aria-live="polite">
              {slide?.caption || slide?.alt}
            </span>
            {slides.length > 1 && (
              <span className="flex shrink-0 gap-1" role="group" aria-label="Photographs">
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
                    <span
                      className={`h-[3px] w-full rounded-full transition-colors ${
                        i === current ? "bg-ink" : "bg-ink/20 hover:bg-ink/45"
                      }`}
                    />
                  </button>
                ))}
              </span>
            )}
          </figcaption>
        </figure>
      </div>

      {/* Ledger: what the Centre has done, with dates */}
      <div className="shell mt-12 pb-14 sm:mt-16 sm:pb-20">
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
