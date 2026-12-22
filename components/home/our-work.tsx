"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Plus } from "lucide-react";
import { CapsTitle } from "@/components/site/ui";
import type { StatView } from "@/lib/content/defaults";

const areas = [
  {
    label: "Research",
    title: "Research and innovation",
    text: "Climate-smart farming, livestock genetics, seed systems, food economics and post-harvest losses, tested on our own farm and herds.",
    image: "/field/farm-evaluation-plants.webp",
    focus: "50% 50%",
    alt: "TETFund evaluators examining crops on the research farm",
    href: "/programmes/research-innovation",
  },
  {
    label: "Postgraduate study",
    title: "Postgraduate study",
    text: "Master's (MSc) programmes running across four clusters, with students now in examinations. PhD programmes open once accredited.",
    image: "/field/lab-microscope.webp",
    focus: "34% 50%",
    alt: "A trainee looking into a microscope",
    href: "/programmes/postgraduate",
  },
  {
    label: "Short courses",
    title: "Short courses and extension",
    text: "Two-week practical courses in post-harvest handling, animal products and livestock breeding, open to farmers, students and professionals.",
    image: "/field/postharvest-sorting.webp",
    focus: "62% 50%",
    alt: "Participants sorting tomatoes and peppers on a training table",
    href: "/programmes/training-extension",
  },
  {
    label: "Livestock genetics",
    title: "Better sheep and goats for Plateau's farmers",
    text: "Artificial insemination and embryo transfer in sheep and goats, with U.S. Livestock Genetics Export, Reproduction Specialty Group and the Plateau State Government.",
    image: "/field/sheep-weighing.webp",
    focus: "50% 50%",
    alt: "A ewe being weighed during selection for breed improvement",
    href: "/programmes/sheep-goat-breeding",
  },
  {
    label: "Enterprise",
    title: "Enterprise and demonstration",
    text: "A research farm of ten plots planted from certified seed, with poultry and crops that earn income to sustain the Centre.",
    image: "/field/planting-2026-rows.webp",
    focus: "33% 50%",
    alt: "The planting team working along ridged rows on the research farm",
    href: "/enterprise-demonstration",
  },
];

/**
 * "What we do": the Centre's areas of work as photo panels, one open at a
 * time, after "Our priorities" on worldbank.org. On phones the panels stack.
 * Below them, the headline figures from Admin > Homepage Figures.
 */
export default function OurWork({ stats }: { stats: StatView[] }) {
  const [open, setOpen] = useState(0);

  return (
    <section id="our-work" aria-labelledby="our-work-title" className="scroll-mt-24 bg-white py-20 sm:py-24">
      <div className="shell">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 id="our-work-title" className="display title-caps display-lg text-forest">
            <CapsTitle text="What *we do*" />
          </h2>
          <Link href="/programmes" className="link-rule self-start text-[0.9375rem] font-bold text-leaf md:self-auto">
            All programmes
          </Link>
        </div>

        <ul className="mt-10 flex flex-col gap-2 lg:h-[32rem] lg:flex-row">
          {areas.map((a, i) => {
            const active = i === open;
            return (
              <li
                key={a.href}
                className={`relative isolate overflow-hidden rounded-[8px] bg-forest text-white transition-[flex-grow,height] duration-500 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none lg:h-auto lg:min-w-[5rem] lg:basis-0 ${
                  active ? "h-[25rem] lg:grow-[5.5]" : "h-[4.5rem] lg:grow"
                }`}
              >
                <Image
                  src={a.image}
                  alt={active ? a.alt : ""}
                  fill
                  sizes="(min-width:1024px) 60vw, 100vw"
                  className={`-z-10 object-cover transition-transform duration-700 ${active ? "scale-100" : "scale-[1.04]"}`}
                  style={{ objectPosition: a.focus }}
                />
                {!active && (
                  <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#082015]/90 via-[#082015]/55 to-[#082015]/10 lg:bg-gradient-to-t lg:via-[#082015]/45 lg:to-transparent" />
                )}

                {!active && (
                  <button
                    type="button"
                    onClick={() => setOpen(i)}
                    aria-expanded="false"
                    className="group absolute inset-0 flex items-center justify-between px-5 text-left lg:flex-col-reverse lg:justify-between lg:px-0 lg:py-6"
                  >
                    <span className="text-[1.0625rem] font-bold lg:rotate-180 lg:whitespace-nowrap lg:[writing-mode:vertical-rl]">{a.label}</span>
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-leaf transition-transform duration-200 group-hover:scale-110">
                      <Plus aria-hidden="true" className="size-5" />
                    </span>
                  </button>
                )}

                {active && (
                  <div className="on-photo on-photo-wide absolute inset-x-0 bottom-0 animate-[rise_.5s_.15s_both] p-6 sm:p-8 lg:p-10 motion-reduce:animate-none">
                    <p className="eyebrow text-lime">{a.label}</p>
                    <h3 className="mt-2 max-w-xl text-[clamp(1.5rem,2.4vw,2rem)] font-bold leading-tight">{a.title}</h3>
                    <p className="mt-3 max-w-lg text-[1rem] leading-relaxed text-white/85">{a.text}</p>
                    <Link
                      href={a.href}
                      className="mt-6 inline-flex h-11 items-center rounded-full bg-white px-7 text-[0.9375rem] font-bold text-leaf transition-colors hover:bg-mist active:scale-[.985]"
                    >
                      Learn more<span className="sr-only"> about {a.title.toLowerCase()}</span>
                    </Link>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <style>{`@keyframes rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}`}</style>

        {stats.length > 0 && (
          <dl className="mt-14 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col border-l-[3px] border-pine pl-5">
                <dt className="mt-2 text-[1rem] font-semibold text-ink">{s.label}</dt>
                <dd className="order-first text-[clamp(2.25rem,3.4vw,3rem)] font-bold leading-none text-forest">
                  {s.value.toLocaleString()}
                  {s.suffix}
                </dd>
                {s.description && <dd className="mt-1 text-[0.9375rem] leading-relaxed text-stone">{s.description}</dd>}
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
