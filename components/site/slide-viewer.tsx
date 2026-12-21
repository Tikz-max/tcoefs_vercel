"use client";

// On-page viewer for one slide deck (lib/content/training-slides.ts): the
// current slide, previous/next (buttons, arrow keys, swipe), full screen,
// the deck's sessions as chapters, and a filmstrip of the current session.
// The address keeps the slide (#part-2-slide-40), so a slide can be shared.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDownToLine, ChevronLeft, ChevronRight, ExternalLink, Maximize2, Minimize2 } from "lucide-react";
import { deckPdf, slideSrc, thumbSrc, type SlideDeck, type SlideSeries } from "@/lib/content/training-slides";

export function SlideViewer({ series, deck }: { series: SlideSeries; deck: SlideDeck }) {
  // Open on the first session's picture rather than the welcome slides every deck shares.
  const start = deck.sessions[0]?.cover ?? 1;
  const [n, setN] = useState(start);
  const [full, setFull] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLOListElement>(null);
  const touchX = useRef<number | null>(null);
  const touched = useRef(false);

  const first = deck.sessions[0]?.from ?? 1;
  const session = deck.sessions.find((s) => n >= s.from && n <= s.to) ?? null;
  const range = useMemo(() => {
    const from = session ? session.from : 1;
    const to = session ? session.to : Math.max(1, first - 1);
    return Array.from({ length: to - from + 1 }, (_, i) => from + i);
  }, [session, first]);

  const go = useCallback(
    (to: number) => {
      touched.current = true;
      setN(Math.min(deck.slides, Math.max(1, to)));
    },
    [deck.slides],
  );

  // Open at the slide named in the address, e.g. #part-2-slide-40 or #part-2.
  useEffect(() => {
    const read = () => {
      const m = window.location.hash.match(new RegExp(`^#${deck.id}(?:-slide-(\\d+))?$`));
      if (!m) return;
      setN(Math.min(deck.slides, Math.max(1, m[1] ? Number(m[1]) : start)));
      // A slide address has no element of its own: bring the deck into view.
      if (m[1]) document.getElementById(deck.id)?.scrollIntoView({ block: "start" });
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [deck.id, deck.slides, start]);

  // Keep the address in step once the visitor has moved through the deck.
  useEffect(() => {
    if (!touched.current) return;
    window.history.replaceState(null, "", `#${deck.id}${n !== start ? `-slide-${n}` : ""}`);
  }, [n, deck.id, start]);

  // Fetch the next slide ahead of time.
  useEffect(() => {
    if (n < deck.slides) {
      const img = new window.Image();
      img.src = slideSrc(series, deck, n + 1);
    }
  }, [n, series, deck]);

  // Bring the current thumbnail into view without scrolling the page.
  useEffect(() => {
    const strip = stripRef.current;
    const item = strip?.querySelector<HTMLElement>(`[data-slide="${n}"]`);
    if (!strip || !item) return;
    const left = item.offsetLeft - strip.clientWidth / 2 + item.clientWidth / 2;
    strip.scrollTo({ left, behavior: touched.current ? "smooth" : "auto" });
  }, [n, range]);

  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement === frameRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void frameRef.current?.requestFullscreen?.();
  };

  const onKey = (e: React.KeyboardEvent) => {
    const to: Record<string, number> = {
      ArrowRight: n + 1,
      PageDown: n + 1,
      ArrowLeft: n - 1,
      PageUp: n - 1,
      Home: 1,
      End: deck.slides,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    go(to[e.key]);
  };

  const pdf = deckPdf(series, deck);
  const label = session ? `${session.label}: ${session.title}` : "Welcome";
  const btn =
    "grid size-10 shrink-0 place-items-center sm:size-11 rounded-full border border-white/25 text-white transition-colors hover:bg-white hover:text-forest disabled:pointer-events-none disabled:opacity-30";

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Viewer */}
      <div className="min-w-0 lg:col-span-8">
        <div
          ref={frameRef}
          tabIndex={0}
          role="region"
          aria-roledescription="slide viewer"
          aria-label={`Part ${deck.part} slides. Use the arrow keys to move between slides.`}
          onKeyDown={onKey}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) > 40) go(dx < 0 ? n + 1 : n - 1);
          }}
          className={`group/viewer overflow-hidden rounded-[8px] border border-black/10 bg-forest outline-none ring-pine ring-offset-2 focus-visible:ring-2 ${
            full ? "flex flex-col" : ""
          }`}
        >
          <div className={`relative bg-black ${full ? "min-h-0 flex-1" : "aspect-video"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP; skips the image optimiser */}
            <img
              key={n}
              src={slideSrc(series, deck, n)}
              alt={`Slide ${n} of ${deck.slides}, ${label}`}
              width={1280}
              height={720}
              decoding="async"
              className="absolute inset-0 size-full object-contain"
            />
            <button
              type="button"
              onClick={() => go(n - 1)}
              disabled={n <= 1}
              aria-label="Previous slide"
              className="absolute inset-y-0 left-0 hidden w-1/5 items-center justify-start pl-3 opacity-0 transition-opacity focus-visible:opacity-100 disabled:hidden group-hover/viewer:opacity-100 sm:flex"
            >
              <span className="grid size-11 place-items-center rounded-full bg-black/55 text-white backdrop-blur"><ChevronLeft className="size-5" /></span>
            </button>
            <button
              type="button"
              onClick={() => go(n + 1)}
              disabled={n >= deck.slides}
              aria-label="Next slide"
              className="absolute inset-y-0 right-0 hidden w-1/5 items-center justify-end pr-3 opacity-0 transition-opacity focus-visible:opacity-100 disabled:hidden group-hover/viewer:opacity-100 sm:flex"
            >
              <span className="grid size-11 place-items-center rounded-full bg-black/55 text-white backdrop-blur"><ChevronRight className="size-5" /></span>
            </button>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 px-3 py-3 text-white sm:gap-3 sm:px-5">
            <button type="button" onClick={() => go(n - 1)} disabled={n <= 1} aria-label="Previous slide" className={btn}>
              <ChevronLeft className="size-5" />
            </button>
            <p className="min-w-[4.5rem] text-center text-[0.95rem] tabular-nums sm:min-w-[7.5rem]" aria-live="polite">
              <span className="hidden sm:inline">Slide </span>
              <span className="font-semibold">{n}</span>
              <span className="text-white/60">
                <span className="sm:hidden"> / </span>
                <span className="hidden sm:inline"> of </span>
                {deck.slides}
              </span>
            </p>
            <button type="button" onClick={() => go(n + 1)} disabled={n >= deck.slides} aria-label="Next slide" className={btn}>
              <ChevronRight className="size-5" />
            </button>
            <p className="hidden min-w-0 flex-1 truncate px-2 text-[0.9rem] text-white/70 md:block">{label}</p>
            <div className="ml-auto flex items-center gap-2">
              <a
                href={`${pdf}#page=${n}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open this slide in the PDF"
                title="Open in the PDF"
                className={`${btn} max-sm:hidden`}
              >
                <ExternalLink className="size-[1.05rem]" />
              </a>
              <a href={pdf} download aria-label={`Download the Part ${deck.part} slides (PDF, ${deck.sizeMb} MB)`} title="Download PDF" className={btn}>
                <ArrowDownToLine className="size-[1.05rem]" />
              </a>
              <button type="button" onClick={toggleFull} aria-label={full ? "Leave full screen" : "Full screen"} title={full ? "Leave full screen" : "Full screen"} className={btn}>
                {full ? <Minimize2 className="size-[1.05rem]" /> : <Maximize2 className="size-[1.05rem]" />}
              </button>
            </div>
          </div>
        </div>

        {/* Filmstrip of the current session */}
        <ol
          ref={stripRef}
          aria-label={`Slides in ${session ? session.label : "the welcome"}`}
          className="mt-3 flex snap-x gap-2 overflow-x-auto pb-2 [scrollbar-width:thin]"
        >
          {range.map((s) => (
            <li key={s} data-slide={s} className="shrink-0 snap-start">
              <button
                type="button"
                onClick={() => go(s)}
                aria-label={`Slide ${s}`}
                aria-current={s === n ? "true" : undefined}
                className={`block overflow-hidden rounded-[4px] border-2 transition-colors ${
                  s === n ? "border-pine" : "border-transparent opacity-75 hover:opacity-100"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumbSrc(series, deck, s)} alt="" width={128} height={72} loading="lazy" decoding="async" className="block h-[72px] w-[128px] object-cover" />
              </button>
            </li>
          ))}
        </ol>

        {session && (
          <div className="mt-5 border-l-2 border-pine pl-5">
            <p className="eyebrow text-pine">
              {session.label} · Slides {session.from} to {session.to}
            </p>
            <p className="mt-2 text-[1rem] leading-relaxed text-stone">{session.summary}</p>
            {session.presenter && <p className="mt-2 text-[0.9rem] font-semibold text-ink">Presented by {session.presenter}</p>}
          </div>
        )}
      </div>

      {/* Chapters */}
      <nav aria-label={`Sessions in Part ${deck.part}`} className="lg:col-span-4">
        <p className="eyebrow text-stone">Sessions</p>
        <ol className="mt-3 border-t border-line">
          {deck.sessions.map((s) => {
            const active = session === s;
            return (
              <li key={`${s.label}-${s.from}`} className="border-b border-line">
                <button
                  type="button"
                  onClick={() => go(s.from)}
                  aria-current={active ? "true" : undefined}
                  className={`flex w-full items-start gap-4 px-2 py-4 text-left transition-colors ${active ? "bg-mist" : "hover:bg-mist/60"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumbSrc(series, deck, s.cover)}
                    alt=""
                    width={112}
                    height={63}
                    loading="lazy"
                    decoding="async"
                    className={`mt-0.5 h-[63px] w-[112px] shrink-0 rounded-[4px] object-cover ring-1 ${active ? "ring-pine" : "ring-line"}`}
                  />
                  <span className="min-w-0">
                    <span className={`block text-[0.8rem] font-semibold ${active ? "text-pine" : "text-stone"}`}>{s.label}</span>
                    <span className="mt-0.5 block text-[0.95rem] font-semibold leading-snug text-ink">{s.title}</span>
                    <span className="mt-1 block text-[0.8rem] text-stone">
                      Slides {s.from} to {s.to}
                      {s.presenter ? ` · ${s.presenter}` : ""}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
