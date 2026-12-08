import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CenteredTitle } from "@/components/site/centered-title";
import type { Spotlight as SpotlightItem } from "@/lib/content/field";

/** "In focus": the Centre's current initiatives as a card grid, after fao.org. */
export default function Spotlight({ spotlights }: { spotlights: SpotlightItem[] }) {
  const fill = spotlights.length % 3 !== 0;
  return (
    <section aria-labelledby="spotlight" className="bg-white py-16 sm:py-20">
      <div className="shell">
        <CenteredTitle id="spotlight" title="In focus">
          <p>Initiatives from the farm, the laboratory and the classroom.</p>
        </CenteredTitle>
        <ul className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {spotlights.map((s) => (
            <li key={s.title}>
              <Link href={s.href} className="group block">
                <span className="relative block aspect-[3/2] overflow-hidden bg-mist">
                  <Image src={s.image} alt={s.alt} fill sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                </span>
                <span className="kicker mt-4 block text-stone">{s.label}</span>
                <span className="mt-2 block text-[1.1875rem] leading-snug text-pine group-hover:underline">{s.title}</span>
                <span className="mt-2 block text-[0.9375rem] leading-relaxed text-stone">{s.body}</span>
              </Link>
            </li>
          ))}
          {fill && (
            <li className="flex flex-col justify-between bg-forest p-7 text-white">
              <div>
                <p className="kicker text-white/70">Programmes</p>
                <p className="mt-3 text-[1.5rem] font-light leading-snug">Research, postgraduate study and short courses at the Centre.</p>
              </div>
              <ul className="mt-8 divide-y divide-white/15 border-y border-white/15">
                {[
                  ["Research and innovation", "/programmes/research-innovation"],
                  ["Postgraduate study", "/programmes/postgraduate"],
                  ["Short courses and extension", "/programmes/training-extension"],
                ].map(([label, href]) => (
                  <li key={href}>
                    <Link href={href} className="flex items-center justify-between py-3 text-[0.9375rem] hover:underline">
                      {label} <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}
