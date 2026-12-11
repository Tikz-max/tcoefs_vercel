"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Spotlight as SpotlightItem } from "@/lib/content/field";
import { CapsTitle } from "@/components/site/ui";

/**
 * Spotlight: the Centre's current initiatives as a carousel. Arrow buttons
 * move one card at a time; on phones and trackpads the row swipes sideways.
 * The page scrolls normally throughout.
 */
export default function Spotlight({ spotlights }: { spotlights: SpotlightItem[] }) {
  const track = useRef<HTMLOListElement>(null);
  const [index, setIndex] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const n = spotlights.length;

  const sync = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const items = Array.from(el.children) as HTMLElement[];
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    const x = el.scrollLeft;
    let best = 0;
    items.forEach((it, i) => {
      if (Math.abs(it.offsetLeft - pad - x) < Math.abs(items[best].offsetLeft - pad - x)) best = i;
    });
    const end = x >= el.scrollWidth - el.clientWidth - 2;
    setIndex(end ? items.length - 1 : best);
    setAtStart(x <= 2);
    setAtEnd(end);
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      el.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [sync]);

  const go = (to: number) => {
    const el = track.current;
    if (!el) return;
    const i = Math.max(0, Math.min(n - 1, to));
    const item = el.children[i] as HTMLElement | undefined;
    if (!item) return;
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: item.offsetLeft - pad, behavior: reduce ? "auto" : "smooth" });
  };

  const arrow =
    "grid size-12 place-items-center rounded-full border border-white/25 text-white transition-colors duration-200 hover:border-white hover:bg-white hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime disabled:pointer-events-none disabled:opacity-30";

  return (
    <section aria-labelledby="spotlight" className="overflow-hidden bg-forest pb-20 pt-24 text-white sm:pb-24 sm:pt-28">
      <div className="shell flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow text-lime">Spotlight</p>
          <h2 id="spotlight" className="display title-caps display-lg mt-3 max-w-3xl text-white">
            <CapsTitle text="What we are *working on*" />
          </h2>
          <p className="mt-4 max-w-md text-[1.0625rem] leading-relaxed text-white/70">
            Initiatives from the farm, the laboratory and the classroom.
          </p>
        </div>
        <div className="hidden items-center gap-3 sm:flex">
          <button type="button" onClick={() => go(index - 1)} disabled={atStart} aria-label="Previous initiative" aria-controls="spotlight-track" className={arrow}>
            <ArrowLeft aria-hidden="true" className="size-5" />
          </button>
          <button type="button" onClick={() => go(index + 1)} disabled={atEnd} aria-label="Next initiative" aria-controls="spotlight-track" className={arrow}>
            <ArrowRight aria-hidden="true" className="size-5" />
          </button>
        </div>
      </div>

      <ol
        id="spotlight-track"
        ref={track}
        tabIndex={0}
        aria-label="Initiatives, scroll sideways for more"
        className="bleed-track relative mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] focus-visible:outline-none sm:gap-5 [&::-webkit-scrollbar]:hidden"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            go(index + 1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            go(index - 1);
          }
        }}
      >
        {spotlights.map((s, i) => (
          <li
            key={s.title}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${n}: ${s.title}`}
            className="w-[86%] shrink-0 snap-start sm:w-[70%] lg:w-[min(64rem,78%)]"
          >
            <article className="group grid h-full overflow-hidden rounded-[8px] bg-white/[0.04] ring-1 ring-white/10 lg:grid-cols-12">
              <div className="relative aspect-[16/10] overflow-hidden lg:col-span-7 lg:aspect-auto lg:min-h-[28rem]">
                <Image
                  src={s.image}
                  alt={s.alt}
                  fill
                  sizes="(min-width:1024px) 55vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-col gap-5 p-6 sm:p-8 lg:col-span-5 lg:justify-between lg:gap-8 lg:p-10">
                <p className="font-display text-[1rem] font-bold text-lime">
                  {String(i + 1).padStart(2, "0")} <span className="text-white/40">/ {String(n).padStart(2, "0")}</span>
                </p>
                <div>
                  <p className="text-[0.9rem] font-medium text-white/60">{s.label}</p>
                  <h3 className="display mt-2 text-[clamp(1.6rem,2.4vw,2.25rem)]">{s.title}</h3>
                  <p className="mt-4 text-[1rem] leading-relaxed text-white/75">{s.body}</p>
                  <Link
                    href={s.href}
                    className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 font-bold text-leaf transition-colors hover:bg-mist"
                  >
                    {s.cta} <ArrowUpRight aria-hidden="true" className="size-4" />
                  </Link>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ol>

      {/* Position: tap a mark to jump; on phones the arrows sit here too */}
      <div className="shell mt-8 flex items-center justify-between gap-6">
        <div className="flex items-center gap-2" role="group" aria-label="Choose an initiative">
          {spotlights.map((s, i) => (
            <button
              key={s.title}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show ${i + 1} of ${n}: ${s.title}`}
              aria-current={i === index ? "true" : undefined}
              className="group grid h-8 place-items-center"
            >
              <span className={`block h-[3px] rounded-full transition-all duration-300 ${i === index ? "w-10 bg-lime" : "w-5 bg-white/25 group-hover:bg-white/50"}`} />
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 sm:hidden">
          <button type="button" onClick={() => go(index - 1)} disabled={atStart} aria-label="Previous initiative" className={arrow}>
            <ArrowLeft aria-hidden="true" className="size-5" />
          </button>
          <button type="button" onClick={() => go(index + 1)} disabled={atEnd} aria-label="Next initiative" className={arrow}>
            <ArrowRight aria-hidden="true" className="size-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
