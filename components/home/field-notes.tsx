import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { CenteredTitle } from "@/components/site/centered-title";
import type { FieldNote } from "@/lib/content/field";

/** Latest activity as an even card row, then the rest as a short list (after fao.org's news). */
export default function FieldNotes({ notes }: { notes: FieldNote[] }) {
  if (notes.length === 0) return null;
  const top = notes.slice(0, 3);
  const more = notes.slice(3, 6);
  return (
    <section aria-labelledby="field-notes" className="bg-mist py-16 sm:py-20">
      <div className="shell">
        <CenteredTitle id="field-notes" title="Latest from the Centre">
          <p>Trainings, field days, visits and lectures, newest first.</p>
        </CenteredTitle>

        <ul className="mt-10 grid gap-px bg-line md:grid-cols-3">
          {top.map((n) => (
            <li key={n.title} className="bg-white">
              <article className="flex h-full flex-col">
                <div className="relative aspect-[3/2] overflow-hidden bg-mist">
                  <Image src={n.image} alt={n.alt} fill sizes="(min-width:1024px) 31vw, 100vw" className="object-cover" />
                </div>
                <div className="p-6">
                  <p className="kicker text-stone">{n.date}</p>
                  <h3 className="mt-2 text-[1.1875rem] leading-snug text-ink">{n.title}</h3>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-stone">{n.body}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>

        {more.length > 0 && (
          <>
            <h3 className="rule-label mt-12">More from the Centre</h3>
            <ul className="mt-5 grid gap-x-8 gap-y-5 md:grid-cols-3">
              {more.map((n) => (
                <li key={n.title} className="flex gap-4">
                  <span className="relative size-20 shrink-0 overflow-hidden bg-white">
                    <Image src={n.image} alt={n.alt} fill sizes="96px" className="object-cover" />
                  </span>
                  <span>
                    <span className="block text-[0.8125rem] text-stone">{n.date}</span>
                    <span className="mt-1 block text-[1rem] leading-snug text-ink">{n.title}</span>
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-3 border-t border-line pt-6">
          <a
            href="https://blog.tcoefs-unijos.org"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-pine hover:underline"
          >
            All stories on the blog <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
          <Link href="/news/newsletters-events" className="inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-pine hover:underline">
            Newsletters and upcoming events <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <Link href="/social" className="inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-pine hover:underline">
            Follow us on social media <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
