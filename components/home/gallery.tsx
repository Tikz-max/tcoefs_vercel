"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import photos from "@/lib/content/gallery.json";
import { CapsTitle } from "@/components/site/ui";

type Photo = (typeof photos)[number];

const THEMES = ["All", "Farm", "Livestock", "Laboratory", "Training", "Students", "Partners", "Events"];
const PAGE = 12;

/**
 * Photographs of the Centre's work, filterable, opening full screen.
 * `themes` limits the set (e.g. ["Training", "Students"]) for use on inner pages.
 */
export default function Gallery({
  themes,
  title = "In the field",
  kicker,
  page = PAGE,
  filters = true,
  tone = "mist",
  id = "gallery-title",
}: {
  themes?: string[];
  title?: string;
  kicker?: string;
  page?: number;
  filters?: boolean;
  tone?: "mist" | "paper";
  id?: string;
} = {}) {
  const [theme, setTheme] = useState("All");
  const [shown, setShown] = useState(page);
  const [open, setOpen] = useState<number | null>(null);

  const pool = useMemo<Photo[]>(() => (themes ? photos.filter((p) => themes.includes(p.theme)) : photos), [themes]);
  const options = useMemo(() => ["All", ...THEMES.slice(1).filter((t) => pool.some((p) => p.theme === t))], [pool]);
  const list = useMemo<Photo[]>(() => (theme === "All" ? pool : pool.filter((p) => p.theme === theme)), [theme, pool]);
  const visible = list.slice(0, shown);

  const step = useCallback(
    (d: number) => setOpen((i) => (i === null ? null : (i + d + list.length) % list.length)),
    [list.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step]);

  const current = open !== null ? list[open] : null;

  return (
    <section aria-labelledby={id} className={`${tone === "mist" ? "bg-mist" : "bg-paper"} py-24 sm:py-32`}>
      <div className="shell">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow text-pine">{kicker ?? `${pool.length} photographs, 2025 to 2026`}</p>
            <h2 id={id} className="display title-caps display-lg mt-3 text-forest"><CapsTitle text={title} /></h2>
          </div>
          {filters && options.length > 2 && (
          <div role="tablist" aria-label="Filter photographs" className="flex flex-wrap gap-2">
            {options.map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={theme === t}
                onClick={() => {
                  setTheme(t);
                  setShown(page);
                }}
                className={`h-10 rounded-full px-4 text-[0.9rem] font-medium transition-colors ${theme === t ? "bg-forest text-white" : tone === "mist" ? "bg-white text-ink hover:bg-[#e7ebe4]" : "bg-mist text-ink hover:bg-[#e7ebe4]"}`}
              >
                {t}
              </button>
            ))}
          </div>
          )}
        </div>

        <motion.ul layout className="mt-10 columns-2 gap-3 sm:gap-4 md:columns-3 lg:columns-4">
          <AnimatePresence mode="popLayout">
            {visible.map((p, i) => (
              <motion.li
                key={p.src}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, delay: Math.min(i, 8) * 0.03 }}
                className="mb-3 break-inside-avoid sm:mb-4"
              >
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  className="group relative block w-full overflow-hidden rounded-[6px] bg-[#dfe3dc] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine"
                  aria-label={`Open photograph: ${p.alt} (${p.event}, ${p.date})`}
                >
                  <Image
                    src={p.src}
                    alt=""
                    width={p.w}
                    height={p.h}
                    sizes="(min-width:1024px) 23vw, (min-width:768px) 31vw, 48vw"
                    className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
                  <span className="absolute inset-x-3 bottom-3 translate-y-2 text-[0.82rem] leading-snug text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                    <span className="block font-semibold">{p.event}</span>
                    <span className="text-white/75">{p.date}</span>
                  </span>
                  <Maximize2 className="absolute right-3 top-3 size-4 text-white opacity-0 drop-shadow transition-opacity group-hover:opacity-100" />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        {shown < list.length && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setShown((s) => s + page)}
              className="inline-flex h-12 items-center rounded-[4px] border border-ink/20 bg-white px-7 text-[0.975rem] font-semibold text-ink hover:border-ink"
            >
              Show more photographs ({list.length - shown} more)
            </button>
          </div>
        )}
      </div>

      <Dialog.Root open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[90] bg-[#050b08]" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed inset-0 z-[95] flex flex-col p-4 text-white outline-none sm:p-8"
          >
            <div className="flex items-center justify-between gap-4">
              <Dialog.Title className="text-[0.9rem] text-white/70">
                {open !== null && `${open + 1} of ${list.length}`}
              </Dialog.Title>
              <Dialog.Close asChild>
                <button type="button" aria-label="Close" className="grid size-11 place-items-center rounded-full bg-white/10 hover:bg-white/20">
                  <X className="size-5" />
                </button>
              </Dialog.Close>
            </div>
            {current && (
              <div className="relative mt-4 flex min-h-0 flex-1 items-center justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.src}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="absolute inset-0"
                  >
                    <Image src={current.src} alt={current.alt} fill sizes="100vw" className="object-contain" />
                  </motion.div>
                </AnimatePresence>
                <button type="button" onClick={() => step(-1)} aria-label="Previous photograph" className="absolute left-0 grid size-12 place-items-center rounded-full bg-white/10 hover:bg-white/20 sm:left-2">
                  <ChevronLeft className="size-6" />
                </button>
                <button type="button" onClick={() => step(1)} aria-label="Next photograph" className="absolute right-0 grid size-12 place-items-center rounded-full bg-white/10 hover:bg-white/20 sm:right-2">
                  <ChevronRight className="size-6" />
                </button>
              </div>
            )}
            {current && (
              <div className="mx-auto mt-4 max-w-3xl text-center">
                <p className="font-display text-[1.15rem] font-bold">{current.event}</p>
                <p className="mt-1 text-[0.95rem] text-white/70">
                  {current.alt} {current.date}.
                </p>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
