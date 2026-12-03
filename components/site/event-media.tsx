"use client";

import Image from "next/image";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, ChevronLeft, ChevronRight, Facebook, Link2, Linkedin, Play, Share2, X } from "lucide-react";

/** Share buttons for one page: native share on phones, then the main networks and copy link. */
export function ShareEvent({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const btn = "inline-flex h-11 items-center gap-2 rounded-full border border-ink/15 bg-white px-4 text-[0.9rem] font-semibold text-ink transition-colors hover:border-ink";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy this link", url);
    }
  };
  const native = async () => {
    try {
      await navigator.share({ title, url });
    } catch {
      /* cancelled */
    }
  };
  return (
    <div className="flex flex-wrap gap-2">
      {typeof navigator !== "undefined" && "share" in navigator && (
        <button type="button" onClick={native} className={`${btn} sm:hidden`}>
          <Share2 className="size-4" /> Share
        </button>
      )}
      <a className={btn} href={`https://wa.me/?text=${t}%20${u}`} target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3a.5.5 0 0 0 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3Z" /></svg>
        WhatsApp
      </a>
      <a className={btn} href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} target="_blank" rel="noopener noreferrer">
        <Facebook className="size-4" /> Facebook
      </a>
      <a className={btn} href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`} target="_blank" rel="noopener noreferrer">
        <Linkedin className="size-4" /> LinkedIn
      </a>
      <a className={btn} href={`https://twitter.com/intent/tweet?text=${t}&url=${u}`} target="_blank" rel="noopener noreferrer">
        <span aria-hidden="true" className="font-bold">X</span> Post
      </a>
      <button type="button" onClick={copy} className={btn}>
        {copied ? <Check className="size-4 text-pine" /> : <Link2 className="size-4" />} {copied ? "Link copied" : "Copy link"}
      </button>
    </div>
  );
}

/** Flyer, photographs and film of an event, opening full screen. */
export function EventMedia({ flyer, photos, video, title }: { flyer?: string; photos: string[]; video: string | null; title: string }) {
  const items = [...(flyer ? [flyer] : []), ...photos];
  const [open, setOpen] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const step = (d: number) => setOpen((i) => (i === null ? null : (i + d + items.length) % items.length));

  if (items.length === 0 && !video) return null;
  return (
    <>
      {video && (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group relative mb-4 block aspect-video w-full overflow-hidden rounded-[24px] bg-forest text-white"
          aria-label={`Watch the film: ${title}`}
        >
          <Image src={`https://i.ytimg.com/vi/${video}/hqdefault.jpg`} alt="" fill unoptimized sizes="(min-width:1024px) 60vw, 100vw" className="object-cover opacity-70 transition-transform duration-700 group-hover:scale-[1.03]" />
          <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-lime text-ink transition-transform group-hover:scale-110">
            <Play className="ml-1 size-7" />
          </span>
          <span className="absolute bottom-5 left-6 font-display text-[1.1rem] font-bold">Watch the film</span>
        </button>
      )}
      {photos.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setOpen(i + (flyer ? 1 : 0))}
                className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-mist"
                aria-label={`Open photograph ${i + 1} from ${title}`}
              >
                <Image quality={90} src={src} alt="" fill sizes="(min-width:1024px) 20vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {flyer && (
        <button type="button" onClick={() => setOpen(0)} className="sr-only focus:not-sr-only">
          Open the flyer
        </button>
      )}

      <Dialog.Root open={open !== null || playing} onOpenChange={(o) => !o && (setOpen(null), setPlaying(false))}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[90] bg-[#050b08]" />
          <Dialog.Content aria-describedby={undefined} className="fixed inset-0 z-[95] flex flex-col p-4 text-white outline-none sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <Dialog.Title className="text-[0.95rem] text-white/75">
                {playing ? title : open !== null ? `${open + 1} of ${items.length}` : ""}
              </Dialog.Title>
              <Dialog.Close asChild>
                <button aria-label="Close" className="grid size-11 place-items-center rounded-full bg-white/10 hover:bg-white/20"><X className="size-5" /></button>
              </Dialog.Close>
            </div>
            <div className="relative mt-4 flex flex-1 items-center justify-center">
              {playing && video && (
                <iframe
                  className="aspect-video max-h-full w-full max-w-6xl rounded-2xl"
                  src={`https://www.youtube-nocookie.com/embed/${video}?autoplay=1&rel=0`}
                  title={title}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              )}
              {open !== null && items[open] && (
                <>
                  <Image quality={90} src={items[open]} alt="" fill sizes="100vw" className="object-contain" />
                  {items.length > 1 && (
                    <>
                      <button type="button" onClick={() => step(-1)} aria-label="Previous" className="absolute left-0 grid size-12 place-items-center rounded-full bg-white/10 hover:bg-white/20"><ChevronLeft className="size-6" /></button>
                      <button type="button" onClick={() => step(1)} aria-label="Next" className="absolute right-0 grid size-12 place-items-center rounded-full bg-white/10 hover:bg-white/20"><ChevronRight className="size-6" /></button>
                    </>
                  )}
                </>
              )}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

/** Flyer thumbnail that opens full screen (used beside the event details). */
export function FlyerButton({ src, title }: { src: string; title: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="group relative block w-full overflow-hidden rounded-[20px] bg-mist ring-1 ring-black/[0.06]" aria-label={`Open the flyer for ${title}`}>
        <Image quality={90} src={src} alt={`Flyer: ${title}`} width={900} height={1100} sizes="(min-width:1024px) 30vw, 100vw" className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.02]" />
      </button>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[90] bg-[#050b08]" />
          <Dialog.Content aria-describedby={undefined} className="fixed inset-0 z-[95] flex flex-col p-4 text-white outline-none sm:p-8">
            <div className="flex items-center justify-between">
              <Dialog.Title className="text-[0.95rem] text-white/75">Flyer</Dialog.Title>
              <Dialog.Close asChild>
                <button aria-label="Close" className="grid size-11 place-items-center rounded-full bg-white/10 hover:bg-white/20"><X className="size-5" /></button>
              </Dialog.Close>
            </div>
            <div className="relative mt-4 flex-1">
              <Image quality={90} src={src} alt={`Flyer: ${title}`} fill sizes="100vw" className="object-contain" />
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
