"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { SafeImage } from "@/components/site/safe-image";
import { Kinetic } from "@/components/site/fx";
import type { HeroSlideView } from "@/lib/content/defaults";

const INTERVAL = 7000;

/**
 * Opening slideshow in a photo card inside the page margins, as on
 * worldbank.org. The photographs are managed in
 * Admin > Homepage Pictures. Slides advance on their own, with arrows,
 * swipe, keyboard and a pause button; motion stops while the visitor
 * hovers, focuses inside, or prefers reduced motion.
 */
export default function Hero({ slides }: { slides: HeroSlideView[] }) {
  const n = slides.length;
  const [current, setCurrent] = useState(0);
  const [stopped, setStopped] = useState(false); // pause button
  const [holding, setHolding] = useState(false); // hover or focus
  const [reduced, setReduced] = useState(false);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  const go = useCallback((d: number) => setCurrent((p) => (p + d + n) % n), [n]);

  const running = n > 1 && !stopped && !holding && !reduced;
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => go(1), INTERVAL);
    return () => clearTimeout(id);
  }, [current, running, go]);

  const slide = slides[current];
  const pad = (v: number) => String(v).padStart(2, "0");

  return (
    <div className="bg-white pt-4 sm:pt-6">
    <section
      aria-roledescription="carousel"
      aria-label="The Centre at work"
      className="relative isolate mx-auto h-[min(46rem,calc(100svh-8.5rem))] min-h-[32rem] w-[calc(100%-2*var(--gutter))] max-w-[calc(84rem-2*var(--gutter))] overflow-hidden rounded-[8px] bg-forest text-white"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      {slides.map((s, i) => (
        <div
          key={`${s.src}-${i}`}
          aria-hidden={i !== current}
          className={`absolute inset-0 -z-10 transition-opacity duration-[1200ms] ease-out motion-reduce:transition-none ${i === current ? "opacity-100" : "opacity-0"}`}
        >
          <SafeImage
            src={s.src}
            alt={i === current ? s.alt : ""}
            fill
            priority={i === 0}
            quality={90}
            sizes="100vw"
            className={`object-cover ${i === current ? "animate-[settle_8s_ease-out_forwards]" : ""} motion-reduce:animate-none`}
          />
        </div>
      ))}
      <style>{`@keyframes settle{from{transform:scale(1.08)}to{transform:scale(1)}}@keyframes fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}`}</style>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-[70%] bg-gradient-to-t from-[#06170e]/95 via-[#06170e]/50 to-transparent" />

      {/* Previous / next (large screens: at the sides; phones: swipe or the controls below) */}
      {n > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous photograph"
            className="absolute left-4 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/20 text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-ink lg:grid xl:left-8"
          >
            <ChevronLeft className="size-6" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next photograph"
            className="absolute right-4 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/20 text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-ink lg:grid xl:right-8"
          >
            <ChevronRight className="size-6" />
          </button>
        </>
      )}

      <div
        className="flex h-full flex-col justify-end px-6 pb-8 sm:px-10 sm:pb-10 lg:px-14"
        onMouseEnter={() => setHolding(true)}
        onMouseLeave={() => setHolding(false)}
        onFocusCapture={() => setHolding(true)}
        onBlurCapture={() => setHolding(false)}
      >
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow text-white/80">
              TETFund Centre of Excellence in Food Security, University of Jos
            </p>
            <Kinetic
              text="Where Nigeria's next harvest is researched"
              className="mt-3 max-w-2xl text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.15] tracking-[-0.01em] text-white/95"
            />
            <p className="mt-4 max-w-lg text-[1.0625rem] leading-relaxed text-white/85 sm:text-[1.25rem]">
              Research, training and enterprise on the Jos Plateau.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="#our-work" className="inline-flex h-12 items-center rounded-full bg-white px-8 text-[0.9375rem] font-bold text-leaf transition-colors hover:bg-mist active:scale-[.985]">
                See our work
              </Link>
              <Link href="/programmes/postgraduate" className="inline-flex h-12 items-center rounded-full border-2 border-white/80 px-8 text-[0.9375rem] font-bold text-white transition-colors hover:bg-white hover:text-leaf active:scale-[.985]">
                Study with us
              </Link>
            </div>
          </div>

          {/* Caption and slide controls */}
          <div className="lg:col-span-5 lg:pl-8">
            <p aria-live="polite" className="min-h-[2.6em] text-[0.875rem] leading-snug text-white/80 lg:text-right">
              {slide?.caption || slide?.alt}
            </p>
            {n > 1 && (
              <div className="mt-3 flex items-center gap-3 lg:justify-end">
                <span className="font-display text-[0.95rem] font-bold tabular-nums text-white">
                  {pad(current + 1)} <span className="text-white/45">/ {pad(n)}</span>
                </span>
                <span className="flex flex-1 gap-1.5 lg:max-w-[16rem]" role="group" aria-label="Choose a photograph">
                  {slides.map((s, i) => (
                    <button
                      key={`${s.src}-bar-${i}`}
                      type="button"
                      aria-label={`Show photograph ${i + 1} of ${n}`}
                      aria-current={i === current}
                      onClick={() => setCurrent(i)}
                      className="group grid h-8 flex-1 place-items-center"
                    >
                      <span className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/30 group-hover:bg-white/50">
                        {i < current && <span className="absolute inset-0 bg-white/80" />}
                        {i === current && (
                          <span
                            key={`${current}-${running}`}
                            className="absolute inset-0 origin-left bg-white"
                            style={running ? { animation: `fill ${INTERVAL}ms linear forwards` } : undefined}
                          />
                        )}
                      </span>
                    </button>
                  ))}
                </span>
                <span className="flex gap-1.5">
                  <button type="button" onClick={() => go(-1)} aria-label="Previous photograph" className="grid size-10 place-items-center rounded-full border border-white/25 hover:bg-white/10 lg:hidden">
                    <ChevronLeft className="size-5" />
                  </button>
                  <button type="button" onClick={() => go(1)} aria-label="Next photograph" className="grid size-10 place-items-center rounded-full border border-white/25 hover:bg-white/10 lg:hidden">
                    <ChevronRight className="size-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setStopped((v) => !v)}
                    aria-label={stopped ? "Play slideshow" : "Pause slideshow"}
                    className="grid size-10 place-items-center rounded-full border border-white/25 hover:bg-white/10"
                  >
                    {stopped ? <Play className="ml-0.5 size-4" /> : <Pause className="size-4" />}
                  </button>
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
    </div>
  );
}
