import Image from "next/image";
import Link from "next/link";
import { ArrowRight, PenLine } from "lucide-react";
import { CapsTitle } from "@/components/site/ui";
import { ALL_LESSONS, TRACKS } from "@/lib/content/learn";

const BLOG_WRITE = "https://blog.tcoefs-unijos.org/write-for-us";

/**
 * The learning hub's four tracks as photo cards, with a line inviting
 * students and staff to write for the blog.
 */
export default function Learn() {
  return (
    <section aria-labelledby="learn-title" className="bg-mist py-20 sm:py-24">
      <div className="shell">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-stone">Free learning hub</p>
            <h2 id="learn-title" className="display title-caps display-lg mt-3 text-forest">
              <CapsTitle text="Learn with *the Centre*" />
            </h2>
            <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-stone">
              {ALL_LESSONS.length} free lessons in {TRACKS.length} tracks, drawn from the Centre&apos;s trainings, webinars, field films and data. No sign-up; your progress stays on your device.
            </p>
          </div>
          <Link
            href="/learn"
            className="inline-flex h-12 shrink-0 items-center self-start rounded-full bg-leaf px-7 text-[0.9375rem] font-bold text-white transition-colors hover:bg-forest active:scale-[.985] md:self-auto"
          >
            Open the learning hub
          </Link>
        </div>

        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TRACKS.map((t) => (
            <li key={t.slug}>
              <Link
                href={`/learn#${t.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-[8px] bg-white shadow-[0_1px_2px_rgba(11,42,28,0.06)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgba(11,42,28,0.35)]"
              >
                <span className="relative block aspect-[4/3] overflow-hidden">
                  <Image
                    src={t.image}
                    alt={t.imageAlt}
                    fill
                    sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 92vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </span>
                <span className="flex flex-1 flex-col p-5">
                  <span className="eyebrow text-stone">
                    {t.lessons.length} {t.lessons.length === 1 ? "lesson" : "lessons"}
                  </span>
                  <span className="mt-2 text-[1.0625rem] font-bold leading-snug text-forest">{t.title}</span>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[0.875rem] font-semibold text-leaf">
                    Start the track
                    <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-col gap-4 rounded-[8px] border border-leaf/25 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <p className="flex items-start gap-3 text-[1rem] leading-relaxed text-ink">
            <PenLine aria-hidden="true" className="mt-1 size-5 shrink-0 text-leaf" />
            <span>
              <strong>Write for the TCoEFS blog.</strong> Students, staff and partners can share field notes, research and opinion on food security.
            </span>
          </p>
          <a
            href={BLOG_WRITE}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-full border-2 border-leaf px-6 text-[0.9375rem] font-bold text-leaf transition-colors hover:bg-leaf hover:text-white"
          >
            How to submit a post
          </a>
        </div>
      </div>
    </section>
  );
}
