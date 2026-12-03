import type { Metadata } from "next";
import "@fontsource-variable/source-serif-4/opsz.css";
import "@fontsource-variable/source-serif-4/opsz-italic.css";
import Link from "next/link";
import { LockOpen } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { PublicationList } from "@/components/site/publication-list";
import { CoverFrame } from "@/components/site/journal-cover";
import { getPublications, hasPage } from "@/lib/content/publications";
import { getTeamProfiles } from "@/lib/content/team";
import { slugOf } from "@/lib/publications/shared";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Research repository",
  description:
    "Peer-reviewed research from the TETFund Centre of Excellence in Food Security, University of Jos: abstracts, DOIs, open-access PDFs and ready-to-use citations.",
};

const displayName = (a: string) => (a.includes(",") ? `${a.split(",").slice(1).join(",").trim()} ${a.split(",")[0].trim()}` : a);

export default async function PublicationsPage() {
  const [items, team] = await Promise.all([getPublications(), getTeamProfiles()]);
  const people = team.map((p) => ({ slug: p.slug, name: p.name }));
  const pages = Object.fromEntries(items.filter(hasPage).map((p) => [p.id, slugOf(p)]));
  const latest = items.filter((p) => hasPage(p) && p.abstract).slice(0, 4);
  const journals = new Set(items.map((i) => i.venue).filter(Boolean)).size;
  const open = items.filter((i) => i.pdf_url).length;

  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero
          crumbs={[{ label: "Research", href: "/programmes/research-innovation" }, { label: "Research repository" }]}
          title="Research *repository.*"
          lede="Peer-reviewed work by the Centre's scientists and partners: read the abstract, download open-access papers and cite them in one click."
          image="/field/lab-microscope.webp"
          imageAlt="A trainee looking into a microscope"
          imagePosition="center 40%"
          meta={[`${items.length} records`, `${journals} journals`, `${open} open access`]}
        />

        {latest.length > 0 && (
          <section className="border-b border-line bg-paper py-16 sm:py-20" aria-labelledby="latest">
            <div className="shell">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-3">
                <h2 id="latest" className="font-serif text-[clamp(1.75rem,3vw,2.4rem)] font-semibold leading-tight text-ink">Latest articles</h2>
                <a href="#archive" className="text-[0.9rem] font-semibold text-pine underline-offset-4 hover:underline">Browse the archive</a>
              </div>
              <ul className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
                {latest.map((p) => (
                  <li key={p.id}>
                    <Link href={`/publications/${slugOf(p)}`} className="group block">
                      <CoverFrame p={p} size="md" className="transition-transform duration-300 group-hover:-translate-y-1" />
                      <span className="mt-5 flex flex-wrap items-center gap-x-3 text-[0.7rem] font-semibold uppercase tracking-[0.1em]">
                        <span className="text-pine">{p.article_type ?? p.type}</span>
                        {p.pdf_url && <span className="inline-flex items-center gap-1 text-[#b4570b]"><LockOpen className="size-3" /> Open access</span>}
                      </span>
                      <span className="mt-2 block font-serif text-[1.12rem] font-semibold leading-snug text-ink group-hover:text-pine">{p.title}</span>
                      <span className="mt-2 block text-[0.85rem] text-ink/75">{p.authors.map(displayName).join(", ")}</span>
                      <span className="mt-1 block font-serif text-[0.88rem] italic text-stone">{p.venue}{p.year ? `, ${p.year}` : ""}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section className="scroll-mt-24 bg-white py-16 sm:py-20" id="archive-section" aria-labelledby="archive">
          <div className="shell">
            <div className="mb-8 border-b-2 border-ink pb-3">
              <h2 id="archive" className="scroll-mt-28 font-serif text-[clamp(1.75rem,3vw,2.4rem)] font-semibold leading-tight text-ink">Archive</h2>
              <p className="mt-1 text-[0.95rem] text-stone">All articles, chapters and reports, newest first.</p>
            </div>
            <PublicationList items={items} people={people} pages={pages} />
            <div className="mt-14 grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-2">
              <div className="bg-[#fbfaf6] p-7 sm:p-9">
                <h2 className="font-serif text-[1.35rem] font-semibold text-ink">Are you a TCoEFS researcher?</h2>
                <p className="mt-2 text-[0.975rem] leading-relaxed text-stone">
                  Send the DOI and PDF of any paper that carries the Centre&apos;s affiliation to{" "}
                  <a href="mailto:tcoefs@unijos.edu.ng" className="font-semibold text-pine">tcoefs@unijos.edu.ng</a>. It will appear here, with its abstract, and on
                  your profile.
                </p>
              </div>
              <div className="bg-[#fbfaf6] p-7 sm:p-9">
                <h2 className="font-serif text-[1.35rem] font-semibold text-ink">Using this research</h2>
                <p className="mt-2 text-[0.975rem] leading-relaxed text-stone">
                  Open-access papers are free to read and share with credit to the authors. Every record has a citation in APA, BibTeX and RIS. Reports, proposals and
                  training materials are in <Link href="/resources" className="font-semibold text-pine">Resources</Link>.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
