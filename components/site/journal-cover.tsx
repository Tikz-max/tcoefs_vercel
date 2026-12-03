import type { PublicationRecord } from "@/lib/publications/shared";

const TONES = [
  ["#0b2a1c", "#c8f56a"],
  ["#123a2a", "#e9f7c9"],
  ["#0a7a46", "#ffffff"],
  ["#1d3b33", "#c8f56a"],
  ["#2b2a1a", "#f2e7b8"],
];

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/** A typographic "cover" for an article: journal, issue and year. */
export function JournalCover({ p, size = "md" }: { p: PublicationRecord; size?: "sm" | "md" | "lg" }) {
  const [bg, fg] = TONES[hash(p.venue ?? p.title) % TONES.length];
  const issue = [p.volume && `Vol. ${p.volume}`, p.issue && `No. ${p.issue}`].filter(Boolean).join(" · ");
  const pad = size === "lg" ? "p-7" : size === "sm" ? "p-4" : "p-5";
  return (
    <div aria-hidden="true" className={`relative flex h-full flex-col justify-between overflow-hidden ${pad}`} style={{ background: bg, color: fg }}>
      <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full opacity-[0.12]" style={{ background: fg }} />
      <p className={`relative font-semibold uppercase tracking-[0.14em] opacity-70 ${size === "sm" ? "text-[0.6rem]" : "text-[0.68rem]"}`}>{p.article_type ?? p.type}</p>
      <div className="relative">
        <p className={`font-display font-bold leading-[1.08] tracking-[-0.02em] ${size === "lg" ? "text-[1.6rem]" : size === "sm" ? "text-[0.95rem]" : "text-[1.2rem]"}`}>{p.venue ?? "TCoEFS"}</p>
        <p className={`mt-2 opacity-75 ${size === "sm" ? "text-[0.7rem]" : "text-[0.8rem]"}`}>{[issue, p.year].filter(Boolean).join(" · ")}</p>
      </div>
    </div>
  );
}
