import Image from "next/image";
import Link from "next/link";
import { fieldNotes } from "@/lib/content/field";
import { socials } from "@/lib/site";

/** A dated record of recent activity, newest first. */
export default function FieldNotes() {
  const facebook = socials.find((s) => /facebook/i.test(s.label));
  return (
    <section aria-labelledby="field-notes" className="border-t border-line bg-mist py-16 sm:py-24">
      <div className="shell">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 id="field-notes" className="display display-xl text-ink">
              Field notes
            </h2>
            <p className="mt-4 text-[1.0625rem] leading-relaxed text-stone">
              What the Centre has been doing, month by month.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem] font-semibold">
            <Link href="/news/newsletters-events" className="text-pine underline-offset-4 hover:underline">
              Newsletters and events
            </Link>
            {facebook && (
              <a href={facebook.href} target="_blank" rel="noopener noreferrer" className="text-pine underline-offset-4 hover:underline">
                Follow on Facebook
              </a>
            )}
          </div>
        </div>

        <ol className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {fieldNotes.map((note) => (
            <li key={note.title}>
              <article>
                <div className="relative aspect-[3/2] overflow-hidden rounded-md bg-[#dfe3dc]">
                  <Image
                    src={note.image}
                    alt={note.alt}
                    fill
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <p className="mt-4 text-[0.8125rem] font-semibold text-pine">
                  <time>{note.date}</time>
                </p>
                <h3 className="mt-1.5 font-display text-[1.3125rem] font-medium leading-snug text-ink">
                  {note.title}
                </h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-stone">
                  {note.body}
                </p>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
