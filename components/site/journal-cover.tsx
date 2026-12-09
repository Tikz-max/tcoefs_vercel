import type { PublicationRecord } from "@/lib/publications/shared";

/**
 * The paper as published: its first page (or the book cover) resting on the
 * site's mist panel. Without an image, a quiet panel with the journal name.
 */
export function JournalCover({ p, size = "md" }: { p: PublicationRecord; size?: "sm" | "md" | "lg" }) {
  const pad = size === "lg" ? "p-6" : size === "sm" ? "p-3" : "p-5";
  if (p.cover_image) {
    return (
      <div aria-hidden="true" className={`flex h-full w-full items-start justify-center overflow-hidden bg-mist ${pad}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={p.cover_image}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-auto w-full max-w-[15rem] rounded-[6px] bg-white shadow-[0_18px_40px_-22px_rgba(11,42,28,0.55)] ring-1 ring-black/[0.06]"
        />
      </div>
    );
  }
  const issue = [p.volume && `Vol. ${p.volume}`, p.issue && `No. ${p.issue}`].filter(Boolean).join(", ");
  return (
    <div aria-hidden="true" className={`flex h-full w-full flex-col justify-end bg-forest text-white ${pad}`}>
      <p className={`font-display font-bold leading-[1.1] tracking-[-0.02em] ${size === "lg" ? "text-[1.5rem]" : size === "sm" ? "text-[0.95rem]" : "text-[1.2rem]"}`}>{p.venue ?? "TCoEFS"}</p>
      <p className={`mt-2 text-lime ${size === "sm" ? "text-[0.72rem]" : "text-[0.82rem]"}`}>{[issue, p.year].filter(Boolean).join(", ")}</p>
    </div>
  );
}
