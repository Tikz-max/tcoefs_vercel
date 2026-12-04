import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Kinetic } from "@/components/site/fx";
import { breadcrumbJsonLd } from "@/lib/seo";

type Crumb = { label: string; href?: string };

/**
 * Opening band for every inner page: a full-width photograph with the
 * breadcrumb, title and summary over it. Without a photograph it falls back
 * to the deep green ground.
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
    <section className="relative isolate overflow-hidden bg-forest text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(crumbs)) }}
      />
      {image && (
        <>
          <Image
            src={image}
            alt={imageAlt}
            fill
            priority
            sizes="100vw"
            className="-z-10 animate-[settle_9s_ease-out_forwards] object-cover motion-reduce:animate-none"
            style={{ objectPosition: imagePosition }}
          />
          <style>{`@keyframes settle{from{transform:scale(1.1)}to{transform:scale(1)}}`}</style>
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/45 to-black/25" />
        </>
      )}
      {!image && (
        <div aria-hidden="true" className="pointer-events-none absolute -right-1/4 -top-1/2 -z-10 h-[160%] w-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(200,245,106,0.16),transparent)]" />
      )}

      <div className={`shell flex flex-col justify-end ${image ? "min-h-[min(36rem,72svh)] pb-14 pt-28 sm:pb-16" : "pb-14 pt-16 sm:pb-16 sm:pt-20"}`}>
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.875rem] text-white/75">
          <Link href="/" className="hover:text-white">
            Home
          </Link>
          {crumbs.map((c) => (
            <span key={c.label} className="flex items-center gap-1.5">
              <ChevronRight aria-hidden="true" className="size-3.5 opacity-60" />
              {c.href ? (
                <Link href={c.href} className="hover:text-white">
                  {c.label}
                </Link>
              ) : (
                <span aria-current="page" className="font-medium text-lime">
                  {c.label}
                </span>
              )}
            </span>
          ))}
        </nav>

        <Kinetic
          text={clean}
          className="mt-5 max-w-5xl text-[clamp(2.5rem,6vw,5.25rem)] font-bold leading-[0.98] tracking-[-0.045em]"
        />

        {lede && <p className="mt-6 max-w-2xl text-[1.0625rem] leading-relaxed text-white/80 sm:text-[1.125rem]">{lede}</p>}

        {meta && (
          <ul className="mt-7 flex flex-wrap gap-2">
            {meta.map((m) => (
              <li key={m} className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[0.85rem] font-medium text-white backdrop-blur">
                {m}
              </li>
            ))}
          </ul>
        )}
        {children}
      </div>
    </section>
  );
}
