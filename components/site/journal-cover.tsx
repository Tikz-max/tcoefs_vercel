import type { PublicationRecord } from "@/lib/publications/shared";

/**
 * The article as it appears in print: a thumbnail of its first page (or the
 * book cover) when we hold one, otherwise a plain title page set like a
 * journal's, with the journal name, issue and title.
 */
export function JournalCover({ p, size = "md" }: { p: PublicationRecord; size?: "sm" | "md" | "lg" }) {
  if (p.cover_image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={p.cover_image}
        alt=""
        loading="lazy"
        decoding="async"
        className="block h-full w-full bg-white object-cover object-top"
      />
    );
  }
  const issue = [p.volume && `Vol. ${p.volume}`, p.issue && `No. ${p.issue}`, p.year].filter(Boolean).join(" · ");
  const sm = size === "sm";
  return (
    <div aria-hidden="true" className={`flex h-full w-full flex-col bg-[#fbfaf6] text-ink ${sm ? "p-2.5" : size === "lg" ? "p-6" : "p-4"}`}>
      <div className="border-b-[3px] border-ink pb-1.5">
        <p className={`font-serif font-semibold leading-tight ${sm ? "text-[0.55rem]" : size === "lg" ? "text-[1.05rem]" : "text-[0.8rem]"}`}>{p.venue ?? "TCoEFS"}</p>
      </div>
      <p className={`mt-1 border-b border-ink/30 pb-1 uppercase tracking-[0.12em] text-ink/60 ${sm ? "text-[0.4rem]" : "text-[0.6rem]"}`}>{issue}</p>
      <p className={`mt-auto font-serif font-semibold leading-snug text-ink/85 ${sm ? "line-clamp-4 text-[0.5rem]" : size === "lg" ? "line-clamp-6 text-[1rem]" : "line-clamp-5 text-[0.7rem]"}`}>{p.title}</p>
      <div className={`mt-2 space-y-1 ${sm ? "" : "mt-3"}`}>
        <span className="block h-px w-full bg-ink/15" />
        <span className="block h-px w-4/5 bg-ink/15" />
        <span className="block h-px w-full bg-ink/15" />
        <span className="block h-px w-3/5 bg-ink/15" />
      </div>
    </div>
  );
}

/** A cover inside a paper frame, at a page's 3:4 proportions. */
export function CoverFrame({ p, size = "md", className = "" }: { p: PublicationRecord; size?: "sm" | "md" | "lg"; className?: string }) {
  return (
    <span className={`block aspect-[3/4] overflow-hidden rounded-[3px] border border-black/10 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06),0_8px_24px_-12px_rgba(0,0,0,0.25)] ${className}`}>
      <JournalCover p={p} size={size} />
    </span>
  );
}
