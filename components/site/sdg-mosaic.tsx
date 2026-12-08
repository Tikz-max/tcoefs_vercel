"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type Goal = {
  n: number;
  name: string;
  color: string;
  /** grid placement on wide screens */
  area: string;
  text: string;
  href: string;
  cta: string;
  image: string;
};

// Official SDG colours. Each statement uses only what the site already says.
const GOALS: Goal[] = [
  {
    n: 2, name: "Zero hunger", color: "#DDA63A", area: "g2",
    text: "Our mandate: research, postgraduate training and enterprise for food security in Nigeria and Africa, from seed systems to sheep and goat breeding.",
    href: "/about", cta: "About the Centre", image: "/field/planting-2026-team.webp",
  },
  {
    n: 1, name: "No poverty", color: "#E5243B", area: "g1",
    text: "Short courses and extension that help farmers and agribusinesses earn more from what they grow, from post-harvest handling to value addition.",
    href: "/programmes/training-extension", cta: "Short courses and extension", image: "/field/postharvest-sorting.webp",
  },
  {
    n: 4, name: "Quality education", color: "#C5192D", area: "g4",
    text: "Master's programmes in food security and sustainable agriculture are running, with PhD programmes awaiting accreditation.",
    href: "/programmes/postgraduate", cta: "Postgraduate study", image: "/field/postharvest-certificates.webp",
  },
  {
    n: 5, name: "Gender equality", color: "#FF3A21", area: "g5",
    text: "A postgraduate programme in Gender, Agriculture and Rural Development, and research on gender-responsive, inclusive extension.",
    href: "/programmes/research-innovation", cta: "Research areas", image: "/field/gallery/2026-11-06_lai-et-training-practical_03.webp",
  },
  {
    n: 8, name: "Decent work and economic growth", color: "#A21942", area: "g8",
    text: "Poultry and crop enterprises on the demonstration farm earn income for the Centre and show farmers working business models.",
    href: "/enterprise-demonstration", cta: "Enterprise and demonstration", image: "/field/broilers-worker.webp",
  },
  {
    n: 13, name: "Climate action", color: "#3F7E44", area: "g13",
    text: "Research on climate-smart agriculture, and a postgraduate programme in Climate Change and Sustainable Food Security.",
    href: "/programmes/research-innovation", cta: "Research areas", image: "/field/farm-to-greenhouse.webp",
  },
  {
    n: 15, name: "Life on land", color: "#56C02B", area: "g15",
    text: "Soil health and regenerative practices in our training, and climate-smart, regenerative farming brought into curricula with Sasakawa Africa Association.",
    href: "/training-capacity-building", cta: "Training and capacity building", image: "/field/farm-tilled.webp",
  },
  {
    n: 17, name: "Partnerships for the goals", color: "#19486A", area: "g17",
    text: "Working with U.S. Livestock Genetics Export, Reproduction Specialty Group, Kansas State University, Plateau State Government, Sasakawa Africa Association and GIZ.",
    href: "/partnerships", cta: "Our partners", image: "/field/gallery/2025-10-14_uslge-rsg-vet-hospital_01.webp",
  },
];

/**
 * The goals the Centre contributes to, as a mosaic of SDG tiles. Pointing at,
 * focusing or tapping a tile fades the others and shows the Centre's part in
 * that goal beside the grid.
 */
export function SdgMosaic() {
  const [active, setActive] = useState(2);
  const g = GOALS.find((x) => x.n === active)!;
  const panel = useRef<HTMLDivElement>(null);
  // On a phone the panel sits above the tiles: bring it into view after a tap.
  const pick = (n: number) => {
    setActive(n);
    if (window.matchMedia("(max-width: 1023px)").matches) {
      const r = panel.current?.getBoundingClientRect();
      if (r && r.top < 0) panel.current!.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* Detail panel */}
      <div
        ref={panel}
        className="relative isolate flex min-h-[22rem] scroll-mt-24 flex-col justify-end overflow-hidden rounded-[20px] p-7 text-white lg:col-span-4 lg:min-h-0"
        aria-live="polite"
      >
        {GOALS.map((x) => (
          <Image
            key={x.n}
            src={x.image}
            alt=""
            fill
            sizes="(min-width:1024px) 33vw, 100vw"
            className={`-z-20 object-cover transition-opacity duration-300 ${x.n === active ? "opacity-100" : "opacity-0"}`}
          />
        ))}
        <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-85 mix-blend-multiply transition-colors duration-300" style={{ background: g.color }} />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        <p className="text-[0.85rem] font-semibold text-white/85">Goal {g.n}</p>
        <h3 className="mt-1 font-display text-[1.7rem] font-bold leading-tight tracking-[-0.02em]">{g.name}</h3>
        <p className="mt-3 text-[0.98rem] leading-relaxed text-white/90">{g.text}</p>
        <Link
          href={g.href}
          className="group mt-6 inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-[0.9rem] font-semibold text-ink transition-transform duration-150 hover:-translate-y-px active:translate-y-px active:scale-[.985]"
        >
          {g.cta}
          <ArrowUpRight aria-hidden="true" className="size-4 transition-transform duration-150 group-hover:-translate-y-px group-hover:translate-x-px" />
        </Link>
      </div>

      <style>{`.sdg-grid{grid-template-areas:"g2 g2" "g2 g2" "g1 g4" "g5 g8" "g13 g13" "g15 g17"}@media(min-width:640px){.sdg-grid{grid-template-areas:"g2 g2 g1 g4" "g2 g2 g5 g8" "g13 g13 g15 g17"}}`}</style>
      {/* Tiles */}
      <div
        className="sdg-grid grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:col-span-8"
        role="group"
        aria-label="Sustainable Development Goals the Centre contributes to"
      >
        {GOALS.map((x) => {
          const on = x.n === active;
          const big = x.n === 2;
          return (
            <button
              key={x.n}
              type="button"
              aria-pressed={on}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(x.n)}
              onFocus={() => setActive(x.n)}
              onClick={() => pick(x.n)}
              style={{ gridArea: x.area, background: x.color }}
              className={`relative flex min-h-[7.5rem] flex-col items-start rounded-[10px] p-3.5 text-left text-white transition-[opacity,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:min-h-[8.5rem] ${
                on ? "opacity-100" : "opacity-70 saturate-[.85] hover:opacity-90"
              } ${big ? "min-h-[15rem] p-6 sm:min-h-0" : ""}`}
            >
              <span className={`font-display font-bold leading-none tracking-[-0.03em] ${big ? "text-[5rem]" : "text-[2.1rem]"}`}>{x.n}</span>
              <span className={`mt-2 font-display font-bold uppercase leading-[1.05] tracking-[0.01em] ${big ? "text-[1.6rem]" : "text-[0.82rem]"}`}>
                {x.name}
              </span>
              {on && (
                <span aria-hidden="true" className="absolute bottom-0 right-0 grid size-7 place-items-center rounded-br-[10px] rounded-tl-[10px] bg-white/95 text-[1rem] font-bold" style={{ color: x.color }}>
                  +
                </span>
              )}
            </button>
          );
        })}
      </div>
      <p className="text-[0.78rem] text-stone lg:col-span-12">
        The Sustainable Development Goals are those of the United Nations. Their colours are used here for information and do not
        imply endorsement by the United Nations.
      </p>
    </div>
  );
}
