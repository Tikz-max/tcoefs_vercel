"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

type Goal = {
  n: number;
  name: string;
  /** Colour sampled from the official icon */
  color: string;
  /** The goal as worded by the United Nations */
  official: string;
  /** The Centre's part, only where the site already states it */
  centre?: { text: string; href: string; cta: string; image: string };
  size: "lg" | "md" | "sm";
};

const GOALS: Goal[] = [
  { n: 1, name: "No poverty", color: "#E8202D", size: "md", official: "End poverty in all its forms everywhere.",
    centre: { text: "Short courses and extension that help farmers and agribusinesses earn more from what they grow, from post-harvest handling to value addition.", href: "/programmes/training-extension", cta: "Short courses and extension", image: "/field/postharvest-sorting.webp" } },
  { n: 2, name: "Zero hunger", color: "#D19F2E", size: "lg", official: "End hunger, achieve food security and improved nutrition and promote sustainable agriculture.",
    centre: { text: "Our mandate: research, postgraduate training and enterprise for food security in Nigeria and Africa, from seed systems to sheep and goat breeding.", href: "/about", cta: "About the Centre", image: "/field/planting-2026-team.webp" } },
  { n: 3, name: "Good health and well-being", color: "#2B9B49", size: "sm", official: "Ensure healthy lives and promote well-being for all at all ages." },
  { n: 4, name: "Quality education", color: "#C42738", size: "md", official: "Ensure inclusive and equitable quality education and promote lifelong learning opportunities for all.",
    centre: { text: "Master's programmes in food security and sustainable agriculture are running, with PhD programmes awaiting accreditation.", href: "/programmes/postgraduate", cta: "Postgraduate study", image: "/field/postharvest-certificates.webp" } },
  { n: 5, name: "Gender equality", color: "#ED432C", size: "md", official: "Achieve gender equality and empower all women and girls.",
    centre: { text: "A postgraduate programme in Gender, Agriculture and Rural Development, and research on gender-responsive, inclusive extension.", href: "/programmes/research-innovation", cta: "Research areas", image: "/field/gallery/2026-11-06_lai-et-training-practical_03.webp" } },
  { n: 6, name: "Clean water and sanitation", color: "#00ADD8", size: "sm", official: "Ensure availability and sustainable management of water and sanitation for all." },
  { n: 7, name: "Affordable and clean energy", color: "#FBB718", size: "sm", official: "Ensure access to affordable, reliable, sustainable and modern energy for all." },
  { n: 8, name: "Decent work and economic growth", color: "#962E47", size: "md", official: "Promote sustained, inclusive and sustainable economic growth, full and productive employment and decent work for all.",
    centre: { text: "Poultry and crop enterprises on the demonstration farm earn income for the Centre and show farmers working business models.", href: "/enterprise-demonstration", cta: "Enterprise and demonstration", image: "/field/broilers-worker.webp" } },
  { n: 9, name: "Industry, innovation and infrastructure", color: "#F16F24", size: "sm", official: "Build resilient infrastructure, promote inclusive and sustainable industrialization and foster innovation." },
  { n: 10, name: "Reduced inequalities", color: "#DF1C84", size: "sm", official: "Reduce inequality within and among countries." },
  { n: 11, name: "Sustainable cities and communities", color: "#F79C27", size: "sm", official: "Make cities and human settlements inclusive, safe, resilient and sustainable." },
  { n: 12, name: "Responsible consumption and production", color: "#CD8C2E", size: "sm", official: "Ensure sustainable consumption and production patterns." },
  { n: 13, name: "Climate action", color: "#4E7A47", size: "md", official: "Take urgent action to combat climate change and its impacts.",
    centre: { text: "Research on climate-smart agriculture, and a postgraduate programme in Climate Change and Sustainable Food Security.", href: "/programmes/research-innovation", cta: "Research areas", image: "/field/farm-to-greenhouse.webp" } },
  { n: 14, name: "Life below water", color: "#007CBA", size: "sm", official: "Conserve and sustainably use the oceans, seas and marine resources for sustainable development." },
  { n: 15, name: "Life on land", color: "#3EAE4A", size: "md", official: "Protect, restore and promote sustainable use of terrestrial ecosystems, sustainably manage forests, combat desertification, and halt and reverse land degradation and halt biodiversity loss.",
    centre: { text: "Soil health and regenerative practices in our training, and climate-smart, regenerative farming brought into curricula with Sasakawa Africa Association.", href: "/training-capacity-building", cta: "Training and capacity building", image: "/field/farm-tilled.webp" } },
  { n: 16, name: "Peace, justice and strong institutions", color: "#00578C", size: "sm", official: "Promote peaceful and inclusive societies for sustainable development, provide access to justice for all and build effective, accountable and inclusive institutions at all levels." },
  { n: 17, name: "Partnerships for the goals", color: "#27426D", size: "sm", official: "Strengthen the means of implementation and revitalize the Global Partnership for Sustainable Development.",
    centre: { text: "Working with U.S. Livestock Genetics Export, Reproduction Specialty Group, Kansas State University, Plateau State Government, Sasakawa Africa Association and GIZ.", href: "/partnerships", cta: "Our partners", image: "/field/gallery/2025-10-14_uslge-rsg-vet-hospital_01.webp" } },
];

/*
 * Square cells, no gaps. Phones: 5 columns x 10 rows. Tablet and up:
 * 10 x 5, with the detail panel beside it on large screens (4 more columns
 * of the same cell size, so every tile stays square).
 */
const CORE = GOALS.filter((x) => x.centre).length;

const LAYOUT = `
.sdg-grid{grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(10,1fr);aspect-ratio:1/2;grid-template-areas:
"g2 g2 g2 g2 g17" "g2 g2 g2 g2 g3" "g2 g2 g2 g2 g6" "g2 g2 g2 g2 g7"
"g1 g1 g4 g4 g9" "g1 g1 g4 g4 g10" "g5 g5 g8 g8 g11" "g5 g5 g8 g8 g12"
"g13 g13 g15 g15 g14" "g13 g13 g15 g15 g16"}
@media(min-width:768px){.sdg-grid{grid-template-columns:repeat(10,1fr);grid-template-rows:repeat(5,1fr);aspect-ratio:2/1;grid-template-areas:
"g2 g2 g2 g2 g1 g1 g4 g4 g5 g5" "g2 g2 g2 g2 g1 g1 g4 g4 g5 g5"
"g2 g2 g2 g2 g8 g8 g13 g13 g15 g15" "g2 g2 g2 g2 g8 g8 g13 g13 g15 g15"
"g17 g3 g6 g7 g9 g10 g11 g12 g14 g16"}}`;

/**
 * The 17 Sustainable Development Goals as a mosaic of their official icons,
 * after fao.org. The eight goals the Centre works towards are in colour and
 * can be pointed at, focused or tapped to show, beside the grid, what the
 * Centre does towards each. The other nine stay grey, for context only.
 */
export function SdgMosaic() {
  const [active, setActive] = useState<number | null>(null);
  const g = GOALS.find((x) => x.n === active) ?? null;
  const panel = useRef<HTMLDivElement>(null);

  const pick = (n: number) => {
    setActive((cur) => (cur === n ? null : n));
    if (window.matchMedia("(max-width: 1023px)").matches) {
      const r = panel.current?.getBoundingClientRect();
      if (r && r.top < 0) panel.current!.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div>
      <style>{LAYOUT}</style>
      <div className="grid lg:grid-cols-[4fr_10fr]" onMouseLeave={() => setActive(null)}>
        {/* Detail panel */}
        <div
          ref={panel}
          aria-live="polite"
          className="relative isolate flex min-h-[20rem] scroll-mt-32 flex-col justify-end overflow-hidden p-6 text-white transition-colors duration-300 sm:p-8"
          style={{ background: g ? g.color : "#3d4a43" }}
        >
          {GOALS.filter((x) => x.centre).map((x) => (
            <Image
              key={x.n}
              src={x.centre!.image}
              alt=""
              fill
              sizes="(min-width:1024px) 33vw, 100vw"
              className={`-z-20 object-cover transition-opacity duration-300 ${x.n === active ? "opacity-100" : "opacity-0"}`}
            />
          ))}
          {g?.centre && (
            <>
              <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-80 mix-blend-multiply" style={{ background: g.color }} />
              <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
            </>
          )}

          {g ? (
            <>
              <p className="text-[0.75rem] font-bold uppercase tracking-[0.07em] text-white/85">Goal {g.n}</p>
              <h3 className="mt-1.5 text-[1.5rem] font-light leading-tight">{g.name}</h3>
              <p className="mt-2 text-[0.8125rem] italic leading-snug text-white/80">{g.official}</p>
              {g.centre ? (
                <>
                  <p className="mt-4 border-t border-white/30 pt-4 text-[0.9375rem] leading-relaxed">{g.centre.text}</p>
                  <Link
                    href={g.centre.href}
                    className="mt-5 inline-flex w-fit items-center gap-2 rounded-[3px] bg-white px-4 py-2.5 text-[0.875rem] font-semibold text-ink transition-colors hover:bg-mist"
                  >
                    {g.centre.cta}
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                </>
              ) : (
                <a
                  href={`https://sdgs.un.org/goals/goal${g.n}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex w-fit items-center gap-1.5 border-b border-white/60 pb-0.5 text-[0.875rem] font-semibold hover:border-white"
                >
                  Goal {g.n} at the United Nations
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </a>
              )}
            </>
          ) : (
            <>
              <p className="text-[0.75rem] font-bold uppercase tracking-[0.07em] text-white/70">{CORE} of 17 goals</p>
              <p className="mt-2 text-[1.375rem] font-light leading-snug">Our work contributes to the goals shown in colour.</p>
              <p className="mt-4 text-[0.9375rem] leading-relaxed text-white/80">
                Zero Hunger is our mandate. Point at or select a coloured goal to see what the Centre does towards it.
              </p>
            </>
          )}
        </div>

        {/* Tiles */}
        <div className="sdg-grid grid" role="group" aria-label={`The 17 Sustainable Development Goals; the ${CORE} in colour are those the Centre works towards`}>
          {GOALS.map((x) => {
            const on = x.n === active;
            const icon = `/sdg/goal-${String(x.n).padStart(2, "0")}.webp`;
            if (!x.centre)
              return (
                <div
                  key={x.n}
                  role="img"
                  aria-label={`Goal ${x.n}: ${x.name}, not a focus of the Centre's work`}
                  title={`Goal ${x.n}: ${x.name}`}
                  style={{ gridArea: `g${x.n}` }}
                  className="relative overflow-hidden bg-[#d5dad6]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- small pre-sized icons, kept out of the image optimiser */}
                  <img src={icon} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full opacity-90" />
                </div>
              );
            return (
              <button
                key={x.n}
                type="button"
                aria-pressed={on}
                aria-label={`Goal ${x.n}: ${x.name}`}
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(x.n)}
                onFocus={() => setActive(x.n)}
                onClick={() => pick(x.n)}
                style={{ gridArea: `g${x.n}`, background: x.color }}
                className={`relative block overflow-hidden transition-opacity duration-200 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white ${
                  active === null || on ? "opacity-100" : "opacity-30"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- small pre-sized icons, kept out of the image optimiser */}
                <img src={icon} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full" />
                {on && (
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0 right-0 grid place-items-end bg-white ${x.size === "sm" ? "size-5" : "size-9"}`}
                    style={{ clipPath: "polygon(100% 0, 100% 100%, 0 100%)" }}
                  >
                    <span className={`font-bold leading-none ${x.size === "sm" ? "p-0.5 text-[0.65rem]" : "p-1 text-[1rem]"}`} style={{ color: x.color }}>
                      +
                    </span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-2 text-[0.875rem] text-ink">
        <li className="flex items-center gap-2.5">
          <span aria-hidden="true" className="grid size-4 grid-cols-2 overflow-hidden">
            <span style={{ background: "#D19F2E" }} /><span style={{ background: "#C42738" }} /><span style={{ background: "#4E7A47" }} /><span style={{ background: "#27426D" }} />
          </span>
          Goals the Centre works towards
        </li>
        <li className="flex items-center gap-2.5 text-stone">
          <span aria-hidden="true" className="size-4 bg-[#d5dad6]" />
          Other goals of the 2030 Agenda
        </li>
      </ul>
      <p className="mt-3 max-w-4xl text-[0.75rem] leading-relaxed text-stone">
        The content of this website has not been approved by the United Nations and does not reflect the views of the United Nations or
        its officials or Member States. Sustainable Development Goal icons: United Nations.
      </p>
    </div>
  );
}
