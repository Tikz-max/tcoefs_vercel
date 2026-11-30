"use client";

import Image from "next/image";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { MapPin, Play, X } from "lucide-react";
import { eventDate, type CentreEvent } from "@/lib/content/events";

/** Past events, filterable by year and kind, each with its photographs. */
export function EventArchive({ events }: { events: CentreEvent[] }) {
  const years = [...new Set(events.map((e) => e.start.slice(0, 4)))];
  const kinds = [...new Set(events.map((e) => e.kind))];
  const [year, setYear] = useState("");
  const [kind, setKind] = useState("");
  const [photo, setPhoto] = useState<{ src: string; title: string } | null>(null);
  const [video, setVideo] = useState<string | null>(null);

  const shown = events.filter((e) => (!year || e.start.startsWith(year)) && (!kind || e.kind === kind));
  const chip = (on: boolean) => `h-10 rounded-full px-4 text-[0.9rem] font-medium transition-colors ${on ? "bg-forest text-white" : "bg-white text-ink hover:bg-[#e7ebe4]"}`;

  return (
    <div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Year" className="flex flex-wrap gap-2">
          <button className={chip(!year)} onClick={() => setYear("")}>All years</button>
          {years.map((y) => <button key={y} className={chip(year === y)} onClick={() => setYear(y)}>{y}</button>)}
        </div>
        <div role="group" aria-label="Kind of event" className="flex flex-wrap gap-2">
          <button className={chip(!kind)} onClick={() => setKind("")}>All</button>
          {kinds.map((k) => <button key={k} className={chip(kind === k)} onClick={() => setKind(k)}>{k}</button>)}
        </div>
      </div>

      <ol className="relative mt-12 border-l-2 border-forest/15 pl-6 sm:pl-10">
        {shown.map((e) => (
          <li key={e.slug} id={e.slug} className="relative scroll-mt-28 pb-12 last:pb-0">
            <span aria-hidden="true" className="absolute -left-[33px] top-1.5 size-4 rounded-full border-4 border-mist bg-lime sm:-left-[49px]" />
            <div className="rounded-[24px] border border-black/[0.06] bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-[0.85rem]">
                <span className="rounded-full bg-forest px-3 py-1 font-semibold text-white">{e.kind}</span>
                <span className="font-semibold text-pine">{eventDate(e)}</span>
                <span className="inline-flex items-center gap-1 text-stone"><MapPin className="size-3.5" /> {e.place}</span>
              </div>
              <h3 className="mt-4 font-display text-[clamp(1.35rem,2.2vw,1.75rem)] font-bold leading-tight tracking-[-0.025em] text-ink">{e.title}</h3>
              <p className="mt-3 max-w-3xl text-[1rem] leading-relaxed text-stone">{e.summary}</p>
              {e.partners.length > 0 && (
                <p className="mt-4 flex flex-wrap gap-2">
                  {e.partners.map((p) => <span key={p} className="rounded-full bg-mist px-3 py-1 text-[0.8rem] font-medium text-ink">{p}</span>)}
                </p>
              )}
              {(e.photos.length > 0 || e.video) && (
                <div className="mt-6 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none]">
                  {e.video && (
                    <button onClick={() => setVideo(e.video)} className="group relative grid h-28 w-44 shrink-0 place-items-center overflow-hidden rounded-2xl bg-forest text-white" aria-label={`Watch the film: ${e.title}`}>
                      <Image src={`https://i.ytimg.com/vi/${e.video}/hqdefault.jpg`} alt="" fill sizes="176px" className="object-cover opacity-60" unoptimized />
                      <span className="relative grid size-11 place-items-center rounded-full bg-lime text-ink transition-transform group-hover:scale-110"><Play className="ml-0.5 size-5" /></span>
                    </button>
                  )}
                  {e.photos.map((src) => (
                    <button key={src} onClick={() => setPhoto({ src, title: e.title })} className="relative h-28 w-40 shrink-0 overflow-hidden rounded-2xl bg-mist" aria-label={`Open photograph from ${e.title}`}>
                      <Image src={src} alt="" fill sizes="160px" className="object-cover transition-transform duration-500 hover:scale-105" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>

      <Dialog.Root open={!!photo || !!video} onOpenChange={(o) => !o && (setPhoto(null), setVideo(null))}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[90] bg-[#050b08]" />
          <Dialog.Content aria-describedby={undefined} className="fixed inset-0 z-[95] flex flex-col p-4 text-white outline-none sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <Dialog.Title className="text-[0.95rem] text-white/75">{photo?.title ?? "Film"}</Dialog.Title>
              <Dialog.Close asChild>
                <button aria-label="Close" className="grid size-11 place-items-center rounded-full bg-white/10 hover:bg-white/20"><X className="size-5" /></button>
              </Dialog.Close>
            </div>
            <div className="relative mt-4 flex-1">
              {photo && <Image src={photo.src} alt="" fill sizes="100vw" className="object-contain" />}
              {video && (
                <iframe
                  className="absolute inset-0 m-auto aspect-video max-h-full w-full max-w-6xl rounded-2xl"
                  src={`https://www.youtube-nocookie.com/embed/${video}?autoplay=1&rel=0`}
                  title="Film"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
