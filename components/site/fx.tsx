"use client";

// Shared motion and display pieces: kinetic headline, reveal, count-up,
// partner marquee and swipeable rail.
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { needsDarkTile } from "@/lib/partner-logos";
import { chosenLanguage } from "@/components/site/language-menu";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Headline whose words rise in one after another. Wrap a phrase in *...* to give it `accent`. */
export function Kinetic({
  text,
  className = "",
  accent = "",
  as: Tag = "h1",
  delay = 0,
}: {
  text: string;
  className?: string;
  accent?: string;
  as?: "h1" | "h2" | "p";
  delay?: number;
}) {
  const reduce = useReducedMotion();
  // While the page is machine-translated, whole sentences translate far
  // better than words in separate boxes, so the headline is plain text.
  const [plain, setPlain] = useState(false);
  useEffect(() => setPlain(chosenLanguage() !== "en"), []);
  const parts = text.split(/(\*[^*]+\*)/).filter(Boolean);
  let i = 0;
  if (plain) {
    return (
      <Tag className={className} style={{ fontFamily: "var(--font-display)" }}>
        {parts.map((part, p) => (
          <span key={p} className={part.startsWith("*") ? accent : ""}>
            {part.replace(/\*/g, "")}
          </span>
        ))}
      </Tag>
    );
  }
  return (
    <Tag className={className} style={{ fontFamily: "var(--font-display)" }}>
      {parts.map((part, p) => {
        const isAccent = part.startsWith("*");
        const words = part.replace(/\*/g, "").split(" ").filter(Boolean);
        return (
          <span key={p} className={isAccent ? accent : ""}>
            {words.map((w) => {
              const n = i++;
              return (
                <span key={`${p}-${n}`} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                  <motion.span
                    className="inline-block"
                    initial={reduce ? false : { y: "105%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.8, ease: EASE, delay: delay + n * 0.06 }}
                  >
                    {w}&nbsp;
                  </motion.span>
                </span>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}

/** Fades and lifts its children the first time they scroll into view. */
export function FadeUp({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.6, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Counts up to `to` once visible. */
export function CountUp({ to, suffix = "", className = "" }: { to: number; suffix?: string; className?: string }) {
  const font = { fontFamily: "var(--font-display)" };
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? to : 0);
  useEffect(() => {
    if (!inView || reduce) return;
    const start = performance.now();
    const dur = 1400;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / dur);
      setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, to]);
  return (
    <span ref={ref} className={className} style={font}>
      {n.toLocaleString()}
      {suffix}
    </span>
  );
}

export const partners = [
  { src: "/partners/color/tetfund.png", alt: "TETFund" },
  { src: "/partners/color/university-of-jos.png", alt: "University of Jos" },
  { src: "/partners/color/uslge.png", alt: "U.S. Livestock Genetics Export" },
  { src: "/partners/color/reproduction-specialty-group.png", alt: "Reproduction Specialty Group" },
  { src: "/partners/color/saa.png", alt: "Sasakawa Africa Association" },
  { src: "/partners/color/giz.png", alt: "GIZ" },
  { src: "/partners/color/plsg.png", alt: "Plateau State Government" },
  { src: "/partners/color/lpres.png", alt: "Plateau L-PRES" },
  { src: "/partners/color/ecofarms-agro.png", alt: "EcoFarms and Agro Services" },
];

/** Partner logos drifting sideways; stops on hover and for reduced motion. */
export function LogoMarquee({ tone = "light" }: { tone?: "light" | "dark" }) {
  const row = [...partners, ...partners];
  return (
    <div className="group relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      <div className="flex w-max animate-marquee gap-4 [--marquee-duration:40s] group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {row.map((p, i) => (
          <div
            key={`${p.alt}-${i}`}
            className={`flex h-20 w-48 shrink-0 items-center justify-center rounded-xl px-6 ${needsDarkTile(p.src) ? "bg-forest" : tone === "dark" ? "bg-white" : "border border-black/[0.06] bg-white"}`}
            aria-hidden={i >= partners.length}
          >
            <Image src={p.src} alt={i >= partners.length ? "" : p.alt} width={160} height={56} className="max-h-11 w-auto object-contain" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Partner logos in a still grid of equal tiles. */
export function LogoGrid() {
  return (
    <ul className="grid grid-cols-3 gap-px overflow-hidden rounded-[6px] border border-line bg-line">
      {partners.map((p) => (
        <li key={p.alt} className={`flex h-20 items-center justify-center px-3 sm:h-24 sm:px-8 ${needsDarkTile(p.src) ? "bg-forest" : "bg-white"}`}>
          <Image src={p.src} alt={p.alt} width={160} height={56} className="max-h-9 w-auto max-w-full object-contain sm:max-h-11" />
        </li>
      ))}
    </ul>
  );
}

/** Horizontal, swipeable row with previous/next buttons. */
export function Rail({ children, label, tone = "light" }: { children: ReactNode; label: string; tone?: "light" | "dark" }) {
  const ref = useRef<HTMLDivElement>(null);
  const go = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: "smooth" });
  const btn = tone === "dark" ? "border-white/20 text-white hover:bg-white/10" : "border-black/15 text-[#0c1f16] hover:bg-black/5";
  return (
    <div>
      <div className="mb-6 flex justify-end gap-2">
        <button type="button" onClick={() => go(-1)} aria-label={`Previous ${label}`} className={`grid size-11 place-items-center rounded-full border ${btn}`}>
          <ChevronLeft className="size-5" />
        </button>
        <button type="button" onClick={() => go(1)} aria-label={`Next ${label}`} className={`grid size-11 place-items-center rounded-full border ${btn}`}>
          <ChevronRight className="size-5" />
        </button>
      </div>
      <div ref={ref} className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {children}
      </div>
    </div>
  );
}

