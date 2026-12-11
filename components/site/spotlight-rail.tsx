"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Rail } from "@/components/site/fx";
import { CapsTitle } from "@/components/site/ui";
import { fieldNotes as builtIn, type FieldNote } from "@/lib/content/field";

/**
 * "Latest from the Centre": recent activity as photo cards, shown above the
 * footer on every page.
 */
export function SpotlightRail() {
  const pathname = usePathname();
  const [fieldNotes, setNotes] = useState<FieldNote[]>(builtIn);
  useEffect(() => {
    let live = true;
    fetch("/api/stories")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (live && d?.news?.length) setNotes(d.news);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  if (pathname.startsWith("/admin") || pathname.startsWith("/demo") || pathname === "/login") return null;

  return (
    <section aria-labelledby="spotlight-rail" className="border-t border-line bg-mist py-20 sm:py-24">
      <div className="shell">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-pine">News</p>
            <h2 id="spotlight-rail" className="display title-caps display-lg mt-2 text-forest">
              <CapsTitle text="*Latest* from the Centre" />
            </h2>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[0.975rem] font-semibold">
            <Link href="/gallery" className="text-pine underline-offset-4 hover:underline">
              Photo gallery
            </Link>
            <a href="https://blog.tcoefs-unijos.org" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-pine underline-offset-4 hover:underline">
              All stories <ArrowUpRight className="size-4" />
            </a>
          </div>
        </div>
        <div className="mt-2">
          <Rail label="stories">
            {fieldNotes.map((n) => (
              <article key={n.title} className="group relative h-[24rem] w-[18.5rem] shrink-0 snap-start overflow-hidden rounded-[8px] text-white transition-transform duration-300 has-[a:hover]:-translate-y-0.5 has-[a:focus-visible]:outline has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-pine sm:w-[21rem]">
                {n.href && (
                  <a href={n.href} {...(/^https?:/.test(n.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="absolute inset-0 z-10 outline-none">
                    <span className="sr-only">{n.title}</span>
                  </a>
                )}
                <Image src={n.image} alt={n.alt} fill sizes="336px" className="object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <div className="absolute inset-x-5 bottom-5">
                  <span className="rounded-full bg-lime px-2.5 py-1 text-[0.75rem] font-semibold text-ink">{n.date}</span>
                  <h3 className="mt-3 font-display text-[1.25rem] font-bold leading-snug tracking-[-0.02em]">
                    {n.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-3 text-[0.875rem] leading-relaxed text-white/80">{n.body}</p>
                  {n.href && (
                    <span aria-hidden className="mt-2 inline-flex items-center gap-1 text-[0.875rem] font-semibold text-lime underline-offset-4 group-hover:underline">
                      Read the story <ArrowUpRight className="size-4" />
                    </span>
                  )}
                </div>
              </article>
            ))}
          </Rail>
        </div>
      </div>
    </section>
  );
}
