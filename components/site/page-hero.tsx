import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Kinetic } from "@/components/site/fx";
import { breadcrumbJsonLd } from "@/lib/seo";

type Crumb = { label: string; href?: string };

/**
 * Opening of every inner page, after worldbank.org: the breadcrumb, then a
 * photograph in a card inside the page margins with the title and summary
 * over a deep green fade. Without a photograph the card is deep green.
 */
export function PageHero({
  crumbs,
  title,
  lede,
  image,
  imageAlt = "",
  imagePosition = "center",
  meta,
  children,
}: {
  crumbs: Crumb[];
  title: string;
  lede?: string;
  image?: string;
  imageAlt?: string;
  imagePosition?: string;
  meta?: string[];
  children?: ReactNode;
}) {
  const clean = title.replace(/\*/g, "").replace(/\.$/, "");
  return (
    <section className="bg-white pt-4 sm:pt-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(crumbs)) }}
      />
      <div className="shell">
        {/* Breadcrumb above the card, as on worldbank.org's inner pages */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-1.5 gap-y-1 pb-4 text-[0.875rem] text-stone">
          <Link href="/" className="hover:text-leaf hover:underline">
            Home
          </Link>
          {crumbs.map((c) => (
            <span key={c.label} className="flex items-center gap-1.5">
              <ChevronRight aria-hidden="true" className="size-3.5 opacity-60" />
              {c.href ? (
                <Link href={c.href} className="hover:text-leaf hover:underline">
                  {c.label}
                </Link>
              ) : (
                <span aria-current="page" className="font-semibold text-forest">
                  {c.label}
                </span>
              )}
            </span>
          ))}
        </nav>

        {/* The photograph sits in a card inside the page margins, with the
            title over a deep green fade at its foot. */}
        <div className="relative isolate overflow-hidden rounded-[8px] bg-forest text-white">
          {image && (
            <>
              <Image
                src={image}
                alt={imageAlt}
                fill
                priority
                sizes="(min-width: 1344px) 1248px, 100vw"
                className="-z-10 animate-[settle_9s_ease-out_forwards] object-cover motion-reduce:animate-none"
                style={{ objectPosition: imagePosition }}
              />
              <style>{`@keyframes settle{from{transform:scale(1.06)}to{transform:scale(1)}}`}</style>
              <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#06170e]/95 via-[#06170e]/55 to-[#06170e]/5" />
            </>
          )}

          <div className={`flex flex-col justify-end px-6 sm:px-10 lg:px-14 ${image ? "min-h-[min(30rem,64svh)] pb-10 pt-24 sm:pb-12" : "pb-12 pt-12 sm:pb-14 sm:pt-16"}`}>
            <Kinetic
              text={clean}
              className="max-w-4xl text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.15] tracking-[-0.01em] text-white/95"
            />

            {lede && <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-white/85 sm:text-[1.25rem] sm:leading-[1.5]">{lede}</p>}

            {meta && (
              <ul className="mt-7 flex flex-wrap gap-2 border-t border-white/20 pt-6">
                {meta.map((m) => (
                  <li key={m} className="rounded-full border-2 border-white/70 px-4 py-1.5 text-[0.8125rem] font-bold text-white">
                    {m}
                  </li>
                ))}
              </ul>
            )}
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
