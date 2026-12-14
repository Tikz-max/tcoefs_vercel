import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Spotlight as SpotlightItem } from "@/lib/content/field";

/**
 * Spotlight: the Centre's current initiatives, laid out flat. The first one
 * leads with a large photograph; the rest sit in a row of cards beneath it.
 * Nothing moves on its own, so every initiative is visible at a glance.
 */
export default function Spotlight({ spotlights }: { spotlights: SpotlightItem[] }) {
  if (!spotlights.length) return null;
  const [lead, ...rest] = spotlights;
  const external = (href: string) => /^https?:/.test(href);

  return (
    <section aria-labelledby="spotlight" className="bg-forest py-20 text-white sm:py-24">
      <div className="shell">
        <div className="max-w-3xl">
          <h2 id="spotlight" className="display display-lg text-white">
            What we are working on
          </h2>
          <p className="mt-4 max-w-xl text-[1.0625rem] leading-relaxed text-white/75">
            Initiatives from the farm, the laboratory and the classroom.
          </p>
        </div>

        <article className="group mt-10 grid overflow-hidden rounded-[6px] bg-white/[0.04] ring-1 ring-white/10 lg:grid-cols-12">
          <div className="relative aspect-[16/10] overflow-hidden lg:col-span-7 lg:aspect-auto lg:min-h-[26rem]">
            <Image
              src={lead.image}
              alt={lead.alt}
              fill
              sizes="(min-width:1024px) 55vw, 100vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-8 lg:col-span-5 lg:p-10">
            <p className="eyebrow text-lime">{lead.label}</p>
            <h3 className="display mt-3 text-[clamp(1.6rem,2.4vw,2.125rem)] leading-tight">{lead.title}</h3>
            <p className="mt-4 text-[1rem] leading-relaxed text-white/75">{lead.body}</p>
            <Link
              href={lead.href}
              className="mt-7 inline-flex h-12 items-center gap-2 self-start rounded-[4px] bg-white px-7 font-semibold text-leaf transition-colors hover:bg-mist active:scale-[.985]"
            >
              {lead.cta} <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </article>

        {rest.length > 0 && (
          <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {rest.map((s) => (
              <li key={s.title}>
                <Link
                  href={s.href}
                  {...(external(s.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex h-full flex-col overflow-hidden rounded-[6px] bg-white/[0.04] ring-1 ring-white/10 transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-white/[0.08]"
                >
                  <span className="relative block aspect-[4/3] overflow-hidden">
                    <Image
                      src={s.image}
                      alt={s.alt}
                      fill
                      sizes="(min-width:1024px) 22vw, (min-width:640px) 45vw, 100vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </span>
                  <span className="flex flex-1 flex-col p-5">
                    <span className="eyebrow text-lime">{s.label}</span>
                    <span className="mt-2 block font-display text-[1.1875rem] font-semibold leading-snug">{s.title}</span>
                    <span className="mt-auto flex items-center gap-1.5 pt-5 text-[0.9375rem] font-semibold text-white/85 group-hover:text-white">
                      {s.cta} <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
