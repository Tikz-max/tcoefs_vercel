import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FadeUp } from "@/components/site/fx";
import type { FieldNote } from "@/lib/content/field";
import { CapsTitle } from "@/components/site/ui";

/** Latest activity as tiles: one large story and the rest beside it. */
export default function FieldNotes({ notes }: { notes: FieldNote[] }) {
  if (notes.length === 0) return null;
  const [lead, ...rest] = notes;
  return (
    <section aria-labelledby="field-notes" className="bg-mist py-24 sm:py-32">
      <div className="shell">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-pine">News</p>
            <h2 id="field-notes" className="display title-caps display-lg mt-3 text-forest"><CapsTitle text="*Latest* from the Centre" /></h2>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/social" className="inline-flex items-center gap-1.5 text-[0.975rem] font-semibold text-pine">
              Follow us on social media
            </Link>
            <a href="https://blog.tcoefs-unijos.org" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[0.975rem] font-semibold text-pine">
              All stories on the blog <ArrowUpRight className="size-4" />
            </a>
          </div>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          <FadeUp className="lg:col-span-2 lg:row-span-2">
            <article className="group relative h-full min-h-[26rem] overflow-hidden rounded-[8px] text-white">
              <Image src={lead.image} alt={lead.alt} fill sizes="(min-width:1024px) 62vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
              <div className="absolute inset-x-7 bottom-7 max-w-xl">
                <span className="rounded-full bg-lime px-3 py-1 text-[0.8rem] font-semibold text-ink">{lead.date}</span>
                <h3 className="display mt-4 text-[clamp(1.75rem,3vw,2.6rem)]">{lead.title}</h3>
                <p className="mt-2 text-[1rem] leading-relaxed text-white/80">{lead.body}</p>
              </div>
            </article>
          </FadeUp>
          {rest.slice(0, 2).map((n, i) => (
            <FadeUp key={n.title} delay={i * 0.08}>
              <article className="group h-full overflow-hidden rounded-[8px] border border-black/[0.06] bg-white">
                <div className="relative aspect-[16/9] overflow-hidden">
                  <Image src={n.image} alt={n.alt} fill sizes="(min-width:1024px) 31vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
                </div>
                <div className="p-6">
                  <p className="text-[0.85rem] font-medium text-pine">{n.date}</p>
                  <h3 className="mt-1.5 font-display text-[1.25rem] font-bold leading-snug tracking-[-0.02em] text-ink">{n.title}</h3>
                </div>
              </article>
            </FadeUp>
          ))}
        </div>

        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {rest.slice(2).map((n, i) => (
            <li key={n.title}>
              <FadeUp delay={i * 0.06} className="flex h-full gap-4 rounded-[8px] border border-black/[0.06] bg-white p-4">
                <span className="relative size-24 shrink-0 overflow-hidden rounded-[8px]">
                  <Image src={n.image} alt={n.alt} fill sizes="96px" className="object-cover" />
                </span>
                <span>
                  <span className="block text-[0.8rem] font-medium text-pine">{n.date}</span>
                  <span className="mt-1 block font-display text-[1.05rem] font-bold leading-snug tracking-[-0.01em] text-ink">{n.title}</span>
                </span>
              </FadeUp>
            </li>
          ))}
        </ul>

        <div className="mt-6">
          <Link href="/news/newsletters-events" className="text-[0.975rem] font-semibold text-pine underline-offset-4 hover:underline">
            Newsletters and upcoming events
          </Link>
        </div>
      </div>
    </section>
  );
}
