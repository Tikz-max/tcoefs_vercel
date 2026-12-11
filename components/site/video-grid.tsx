"use client";

import Image from "next/image";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Play, X } from "lucide-react";
import type { Video } from "@/lib/content/videos";

/** Video tiles that play in a full-screen player (privacy-enhanced YouTube). */
export function VideoGrid({ videos }: { videos: Video[] }) {
  const [playing, setPlaying] = useState<Video | null>(null);
  const [lead, ...rest] = videos;
  if (!lead) return null;
  const Tile = ({ v, big = false }: { v: Video; big?: boolean }) => (
    <button
      onClick={() => setPlaying(v)}
      className={`group relative block w-full overflow-hidden rounded-[8px] bg-forest text-left text-white ${big ? "aspect-[16/9]" : "aspect-video"}`}
      aria-label={`Play: ${v.title}`}
    >
      <Image src={`https://i.ytimg.com/vi/${v.id}/${big ? "maxresdefault" : "hqdefault"}.jpg`} alt="" fill sizes={big ? "(min-width:1024px) 66vw, 100vw" : "(min-width:1024px) 33vw, 100vw"} unoptimized className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-[1.04]" />
      <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
      <span className={`absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-lime text-ink transition-transform group-hover:scale-110 ${big ? "size-20" : "size-14"}`}>
        <Play className={`ml-1 ${big ? "size-8" : "size-6"}`} />
      </span>
      <span className="absolute inset-x-5 bottom-5 sm:inset-x-7 sm:bottom-7">
        {v.date && <span className="rounded-full bg-white/15 px-2.5 py-1 text-[0.78rem] backdrop-blur">{v.date}</span>}
        <span className={`mt-3 block font-display font-bold leading-snug tracking-[-0.02em] ${big ? "text-[clamp(1.5rem,2.6vw,2.25rem)]" : "text-[1.15rem]"}`}>{v.title}</span>
        {big && v.description && <span className="mt-2 block max-w-2xl text-[0.95rem] text-white/80">{v.description}</span>}
      </span>
    </button>
  );
  return (
    <>
      <Tile v={lead} big />
      {rest.length > 0 && (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((v) => <li key={v.id}><Tile v={v} /></li>)}
        </ul>
      )}
      <Dialog.Root open={!!playing} onOpenChange={(o) => !o && setPlaying(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[90] bg-[#050b08]" />
          <Dialog.Content aria-describedby={undefined} className="fixed inset-0 z-[95] flex flex-col p-4 text-white outline-none sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <Dialog.Title className="font-display text-[1.05rem] font-bold">{playing?.title}</Dialog.Title>
              <Dialog.Close asChild>
                <button aria-label="Close" className="grid size-11 place-items-center rounded-full bg-white/10 hover:bg-white/20"><X className="size-5" /></button>
              </Dialog.Close>
            </div>
            {playing && (
              <div className="relative mt-4 flex flex-1 items-center justify-center">
                <iframe
                  className="aspect-video max-h-full w-full max-w-6xl rounded-[8px]"
                  src={`https://www.youtube-nocookie.com/embed/${playing.id}?autoplay=1&rel=0`}
                  title={playing.title}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
