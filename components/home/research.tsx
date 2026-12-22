import Link from "next/link";
import { CapsTitle } from "@/components/site/ui";
import { JournalCover } from "@/components/site/journal-cover";
import { getPublications, hasPage } from "@/lib/content/publications";
import { slugOf } from "@/lib/publications/shared";

const summary = (s: string, n = 220) => {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= n) return t;
  const cut = t.slice(0, n);
  // Stop at the end of a sentence where there is one, rather than mid-thought.
  const stop = cut.lastIndexOf(". ");
  if (stop > 90) return cut.slice(0, stop + 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
};

/**
 * The two newest papers with an abstract and a first-page image, after
 * "Research & publications" on worldbank.org, with a way into the repository.
 */
export default async function Research() {
  const items = (await getPublications()).filter((p) => hasPage(p) && p.abstract);
  const withCover = items.filter((p) => p.cover_image);
  const papers = (withCover.length >= 2 ? withCover : items).slice(0, 2);
  if (papers.length === 0) return null;

  return (
    <section aria-labelledby="research-title" className="bg-white py-20 sm:py-24">
      <div className="shell">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 id="research-title" className="display title-caps display-lg text-forest">
              <CapsTitle text="Research and *publications*" />
            </h2>
            <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-stone">
              Peer-reviewed work by the Centre&apos;s scientists, with abstracts, citations and open-access PDFs.
            </p>
          </div>
        </div>

        <ul className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-12">
          {papers.map((p) => {
            const href = `/publications/${slugOf(p)}`;
            return (
              <li key={p.id} className="grid gap-6 sm:grid-cols-[11rem_minmax(0,1fr)]">
                <Link href={href} tabIndex={-1} aria-hidden="true" className="group block aspect-[3/4] w-40 overflow-hidden rounded-[6px] sm:w-auto">
                  <span className="block h-full transition-transform duration-500 group-hover:-translate-y-1">
                    <JournalCover p={p} size="sm" />
                  </span>
                </Link>
                <div className="min-w-0">
                  <p className="eyebrow text-stone">
                    {[p.type, p.year].filter(Boolean).join(", ")}
                  </p>
                  <h3 className="mt-2 text-[1.25rem] font-bold leading-snug text-forest">
                    <Link href={href} className="underline-offset-4 hover:underline">
                      {p.title}
                    </Link>
                  </h3>
                  <span aria-hidden="true" className="mt-4 block h-[3px] w-10 bg-pine" />
                  <p className="mt-4 text-[0.975rem] leading-relaxed text-stone">{summary(p.abstract!)}</p>
                  <Link href={href} className="link-rule mt-4 inline-block text-[0.9375rem] font-bold text-leaf">
                    Read the paper<span className="sr-only">: {p.title}</span>
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-12 flex flex-wrap gap-3">
          <Link
            href="/publications"
            className="inline-flex h-12 items-center rounded-full bg-leaf px-8 text-[0.9375rem] font-bold text-white transition-colors hover:bg-forest active:scale-[.985]"
          >
            More research and publications
          </Link>
          <Link
            href="/programmes/research-innovation"
            className="inline-flex h-12 items-center rounded-full border-2 border-leaf px-8 text-[0.9375rem] font-bold text-leaf transition-colors hover:bg-leaf hover:text-white active:scale-[.985]"
          >
            Our research areas
          </Link>
        </div>
      </div>
    </section>
  );
}
