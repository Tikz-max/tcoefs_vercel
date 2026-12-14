"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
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
    <section aria-labelledby="spotlight-rail" className="border-t border-line bg-white py-20 sm:py-24">
      <div className="shell">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="spotlight-rail" className="display display-lg text-forest">
              Latest from the Centre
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
        <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {fieldNotes.slice(0, 4).map((n) => {
            const ext = !!n.href && /^https?:/.test(n.href);
            const body = (
              <>
                <span className="relative block aspect-[4/3] overflow-hidden rounded-[6px] bg-cloud">
                  <Image src={n.image} alt={n.alt} fill sizes="(min-width:1024px) 22vw, (min-width:640px) 45vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                </span>
                {n.date && <span className="mt-4 block text-[0.875rem] text-stone">{n.date}</span>}
                <span className="mt-1.5 block font-display text-[1.1875rem] font-semibold leading-snug text-forest underline-offset-4 group-hover:underline">{n.title}</span>
                <span className="mt-2 line-clamp-3 block text-[0.9375rem] leading-relaxed text-stone">{n.body}</span>
              </>
            );
            return (
              <li key={n.title}>
                {n.href ? (
                  <a href={n.href} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="group block">
                    {body}
                  </a>
                ) : (
                  <div className="group">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
