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
 * worldbank.org, with three pointers into the site along its foot. The
 * photographs are managed in Admin > Homepage Pictures. Slides advance on
 * their own, with arrows, swipe, keyboard and a pause button; motion stops
 * while the visitor hovers, focuses inside, or prefers reduced motion.
 */
/** A pointer under the hero: the next event, the newest paper, an initiative. */
export type HeroLink = { kicker: string; title: string; href: string; image: string; external?: boolean };

export default function Hero({ slides, more = [] }: { slides: HeroSlideView[]; more?: HeroLink[] }) {
  const n = slides.length;
  const [current, setCurrent] = useState(0);
  // The photograph on its way out stays in full underneath while the next one
  // fades in over it, so two half-clear pictures never mix.
  const [shown, setShown] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  if (shown !== current) {
    setPrevious(shown);
    setShown(current);
  }
  const [stopped, setStopped] = useState(false); // pause button
  const [holding, setHolding] = useState(false); // hover or focus
  const [reduced, setReduced] = useState(false);
  const touchX = useRef<number | null>(null);
  // Load only the first photo at first; fetch each next one shortly before
  // it is shown, so phones do not download the whole slideshow up front.
  const [loaded, setLoaded] = useState<Set<number>>(() => new Set([0]));
  useEffect(() => {
    if (n < 2) return;
    const t = setTimeout(
      () => setLoaded((s) => (s.has(current) && s.has((current + 1) % n) ? s : new Set(s).add(current).add((current + 1) % n))),
      current === 0 && loaded.size === 1 ? 2500 : 0,
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, n]);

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

  const pad = (v: number) => String(v).padStart(2, "0");

  return (
    <div className="bg-white pt-4 sm:pt-6">
      <div className="relative mx-auto w-[calc(100%-2*var(--gutter))] max-w-[calc(84rem-2*var(--gutter))] overflow-hidden rounded-[8px] bg-forest text-white">
        <section
          aria-roledescription="carousel"
          aria-label="The Centre at work"
          className="relative isolate overflow-hidden max-[374px]:min-h-[39rem] min-[375px]:max-sm:min-h-[33rem] h-[clamp(30rem,calc(100svh-12rem),40rem)] lg:h-[clamp(38rem,calc(100svh-8.5rem),54rem)]"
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
              className={`absolute inset-0 ${i === current ? "-z-10 opacity-100 transition-opacity duration-[1200ms] ease-out motion-reduce:transition-none" : i === previous ? "-z-20 opacity-100" : "-z-30 opacity-0"}`}
            >
              {(loaded.has(i) || i === current) && (
              <SafeImage
                src={s.src}
                alt={i === current ? s.alt : ""}
                fill
                priority={i === 0}
                quality={75}
                sizes="(min-width:1344px) 1280px, 100vw"
                className={`object-cover ${i === current || i === previous ? "animate-[settle_8s_ease-out_forwards]" : ""} motion-reduce:animate-none`}
              />
              )}
            </div>
          ))}
          <style>{`@keyframes settle{from{transform:scale(1.08)}to{transform:scale(1)}}@keyframes fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}`}</style>

          <div
            className="flex h-full flex-col justify-end"
            onMouseEnter={() => setHolding(true)}
            onMouseLeave={() => setHolding(false)}
            onFocusCapture={() => setHolding(true)}
            onBlurCapture={() => setHolding(false)}
          >
            <div className={`on-photo on-photo-wide flex flex-col gap-7 px-6 pb-7 sm:px-10 sm:pb-9 lg:flex-row lg:items-end lg:justify-between lg:px-14 ${more.length > 0 ? "lg:pb-[12.5rem] lg:[--foot:13rem]" : "lg:pb-12 lg:[--foot:4rem]"}`}>
              <div className="max-w-2xl">
                <p className="eyebrow text-white">TETFund Centre of Excellence in Food Security, University of Jos</p>
                <Kinetic
                  text="Where Nigeria's next harvest is researched"
                  className="mt-3 max-w-xl text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.15] tracking-[-0.01em] text-white"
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

              {n > 1 && (
                <div className="flex items-center gap-3 lg:w-[17rem]">
                  <span className="text-[0.875rem] font-bold tabular-nums text-white">
                    {pad(current + 1)} <span className="text-white/80">/ {pad(n)}</span>
                  </span>
                  <span aria-hidden="true" className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-white/30 sm:hidden">
                    <span className="absolute inset-y-0 left-0 bg-white transition-[width] duration-500" style={{ width: `${((current + 1) / n) * 100}%` }} />
                  </span>
                  <span className="hidden flex-1 gap-1.5 sm:flex" role="group" aria-label="Choose a photograph">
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
                    <button type="button" onClick={() => go(-1)} aria-label="Previous photograph" className="grid size-10 place-items-center rounded-full border border-white/30 transition-colors hover:bg-white hover:text-leaf">
                      <ChevronLeft className="size-5" />
                    </button>
                    <button type="button" onClick={() => go(1)} aria-label="Next photograph" className="grid size-10 place-items-center rounded-full border border-white/30 transition-colors hover:bg-white hover:text-leaf">
                      <ChevronRight className="size-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setStopped((v) => !v)}
                      aria-label={stopped ? "Play slideshow" : "Pause slideshow"}
                      className="grid size-10 place-items-center rounded-full border border-white/30 transition-colors hover:bg-white hover:text-leaf"
                    >
                      {stopped ? <Play className="ml-0.5 size-4" /> : <Pause className="size-4" />}
                    </button>
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* More from the Centre: three pointers into the site */}
        {more.length > 0 && (
          <div className="border-t border-white/10 px-6 py-6 sm:px-10 lg:absolute lg:inset-x-0 lg:bottom-0 lg:border-0 lg:px-14 lg:pb-9 lg:pt-0">
            <div className="flex items-center gap-4">
              <h2 className="eyebrow shrink-0 text-lime">More from the Centre</h2>
              <span aria-hidden="true" className="h-px flex-1 bg-white/25" />
            </div>
            <ul className="mt-5 grid gap-5 md:grid-cols-3 md:gap-8">
              {more.map((m) => {
                const inner = (
                  <>
                    <span className="relative block h-[4.5rem] w-[6.5rem] shrink-0 md:max-lg:h-12 md:max-lg:w-[4.25rem] overflow-hidden rounded-[6px] bg-white/10">
                      <SafeImage src={m.image} alt="" fill sizes="104px" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[0.75rem] font-bold uppercase tracking-[0.09em] text-white/65">{m.kicker}</span>
                      <span className="mt-1 line-clamp-3 block text-[0.975rem] font-semibold leading-snug text-white underline-offset-4 group-hover:underline">{m.title}</span>
                    </span>
                  </>
                );
                return (
                  <li key={m.href + m.title}>
                    {m.external ? (
                      <a href={m.href} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-4 md:max-lg:gap-3">{inner}</a>
                    ) : (
                      <Link href={m.href} className="group flex items-start gap-4 md:max-lg:gap-3">{inner}</Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
