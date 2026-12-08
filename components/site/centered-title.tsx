import type { ReactNode } from "react";

/** Centred section title with a short accent bar above it, as on fao.org. */
export function CenteredTitle({ id, title, children, tone = "light" }: { id?: string; title: string; children?: ReactNode; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <div className="mx-auto max-w-3xl text-center">
      <span aria-hidden="true" className={`mx-auto block h-0.5 w-10 ${dark ? "bg-white/70" : "bg-pine"}`} />
      <h2 id={id} className={`mt-4 text-[clamp(1.6rem,2.4vw,2rem)] font-light leading-tight ${dark ? "text-white" : "text-ink"}`}>
        {title}
      </h2>
      {children && <div className={`mt-4 text-[1rem] leading-relaxed ${dark ? "text-white/75" : "text-stone"}`}>{children}</div>}
    </div>
  );
}
