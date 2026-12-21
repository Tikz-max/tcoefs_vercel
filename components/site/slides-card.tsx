import Link from "next/link";
import { ArrowDownToLine, Presentation } from "lucide-react";
import { deckHref, deckPdf, slideSrc, slidesForEvent } from "@/lib/content/training-slides";

/** "Slides from this training" panel for an event or lesson, when its deck is on the site. */
export function SlidesCard({ event, className = "" }: { event: string; className?: string }) {
  const found = slidesForEvent(event);
  if (!found) return null;
  const { series, deck } = found;
  return (
    <div className={`overflow-hidden rounded-[8px] border border-line bg-white sm:grid sm:grid-cols-[minmax(0,15rem)_1fr] ${className}`}>
      <Link href={deckHref(series, deck)} className="relative block aspect-video bg-mist sm:aspect-auto">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={slideSrc(series, deck, deck.cover)} alt="" width={1280} height={720} loading="lazy" className="size-full object-cover" />
      </Link>
      <div className="p-6">
        <p className="eyebrow inline-flex items-center gap-2 text-pine">
          <Presentation aria-hidden="true" className="size-4" /> Slides · Part {deck.part} of {series.decks.length}
        </p>
        <h2 className="mt-2 font-display text-[1.2rem] font-bold leading-snug tracking-[-0.015em] text-ink">{deck.title}</h2>
        <p className="mt-1.5 text-[0.9rem] text-stone">
          {deck.sessions.length} sessions · {deck.slides} slides · from {series.shortTitle.replace(/ slides$/, "")}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href={deckHref(series, deck)}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-leaf px-6 text-[0.9rem] font-bold text-white transition-colors hover:bg-forest"
          >
            View slides
          </Link>
          <a
            href={deckPdf(series, deck)}
            download
            className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-leaf px-5 text-[0.9rem] font-bold text-leaf transition-colors hover:bg-leaf hover:text-white"
          >
            <ArrowDownToLine aria-hidden="true" className="size-4" /> PDF, {deck.sizeMb} MB
          </a>
        </div>
      </div>
    </div>
  );
}
