"use client";

import Image from "next/image";
import { useCallback, useState, useSyncExternalStore } from "react";
import { Check, CheckCircle2, Circle, Play } from "lucide-react";
import { PROGRESS_KEY } from "@/lib/content/learn";

// Progress lives in this browser only: no account, nothing sent anywhere.
const EVENT = "tcoefs-learn-progress";

function read(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

let cache: string[] | null = null;
let cacheRaw: string | null = null;
function snapshot(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(PROGRESS_KEY);
  } catch {
    /* storage blocked */
  }
  if (cache && raw === cacheRaw) return cache;
  cacheRaw = raw;
  cache = read();
  return cache;
}
const EMPTY: string[] = [];

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}

export function useProgress() {
  const done = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  const toggle = useCallback((slug: string, on?: boolean) => {
    const cur = read();
    const has = cur.includes(slug);
    const want = on ?? !has;
    const next = want ? (has ? cur : [...cur, slug]) : cur.filter((s) => s !== slug);
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
    } catch {
      /* storage blocked: progress just is not kept */
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return { done, toggle };
}

/** "2 of 4 done" with a bar, for a track. */
export function TrackProgress({ lessons, tone = "light" }: { lessons: string[]; tone?: "light" | "dark" }) {
  const { done } = useProgress();
  const n = lessons.filter((l) => done.includes(l)).length;
  const pct = Math.round((n / lessons.length) * 100);
  const dark = tone === "dark";
  return (
    <div className="flex items-center gap-3" aria-label={`${n} of ${lessons.length} lessons done`}>
      <span className={`h-1.5 flex-1 overflow-hidden rounded-full ${dark ? "bg-white/20" : "bg-ink/10"}`}>
        <span className={`block h-full rounded-full transition-[width] duration-500 ${dark ? "bg-lime" : "bg-pine"}`} style={{ width: `${pct}%` }} />
      </span>
      <span className={`shrink-0 text-[0.8125rem] tabular-nums ${dark ? "text-white/75" : "text-stone"}`}>
        {n} of {lessons.length} done
      </span>
    </div>
  );
}

/** A tick beside a lesson in a list. */
export function LessonTick({ slug }: { slug: string }) {
  const { done } = useProgress();
  return done.includes(slug) ? (
    <CheckCircle2 aria-label="Done" className="size-5 shrink-0 text-pine" />
  ) : (
    <Circle aria-hidden="true" className="size-5 shrink-0 text-ink/25" />
  );
}

/** Mark the lesson done (or not). */
export function DoneButton({ slug }: { slug: string }) {
  const { done, toggle } = useProgress();
  const on = done.includes(slug);
  return (
    <button
      type="button"
      onClick={() => toggle(slug)}
      aria-pressed={on}
      className={`inline-flex h-12 items-center gap-2 rounded-[4px] px-6 text-[0.9375rem] font-semibold transition-colors ${
        on ? "bg-pine text-white hover:bg-forest" : "bg-white text-ink ring-1 ring-ink/20 hover:ring-ink/40"
      }`}
    >
      {on ? <Check className="size-5" /> : <Circle className="size-5" />}
      {on ? "Done. Well done!" : "Mark as done"}
    </button>
  );
}

/** Click-to-play video: nothing loads from YouTube until the reader asks. */
export function LessonPlayer({ id, title }: { id: string; title: string }) {
  const [play, setPlay] = useState(false);
  return (
    <div className="relative aspect-video overflow-hidden rounded-[8px] bg-forest">
      {play ? (
        <iframe
          className="absolute inset-0 size-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setPlay(true)} aria-label={`Play: ${title}`} className="group absolute inset-0 text-white">
          <Image src={`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`} alt="" fill sizes="(min-width:1024px) 60vw, 100vw" unoptimized className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-[1.03]" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <span className="absolute left-1/2 top-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-lime text-ink transition-transform group-hover:scale-110">
            <Play className="ml-1 size-8" />
          </span>
          <span className="absolute bottom-4 left-5 text-[0.8125rem] text-white/80">Plays from YouTube</span>
        </button>
      )}
    </div>
  );
}
