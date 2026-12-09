import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight, LockOpen } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { PublicationList } from "@/components/site/publication-list";
import { JournalCover } from "@/components/site/journal-cover";
import { getPublications, hasPage } from "@/lib/content/publications";
import { getTeamProfiles } from "@/lib/content/team";
import { slugOf } from "@/lib/publications/shared";

export const revalidate = 300;

export const metadata: Metadata = pageMeta({
  path: "/publications",
  title: "Research Repository: Food Security Publications",
  description:
    "Peer-reviewed research on food security, livestock, crops and agricultural economics in Nigeria from the TETFund Centre of Excellence in Food Security, University of Jos: abstracts, DOIs, open-access PDFs and citations.",
});

const displayName = (a: string) => (a.includes(",") ? `${a.split(",").slice(1).join(",").trim()} ${a.split(",")[0].trim()}` : a);

export default async function PublicationsPage() {
  const [items, team] = await Promise.all([getPublications(), getTeamProfiles()]);
  const people = team.map((p) => ({ slug: p.slug, name: p.name }));
  const pages = Object.fromEntries(items.filter(hasPage).map((p) => [p.id, slugOf(p)]));
  const latest = items.filter((p) => hasPage(p) && p.abstract).slice(0, 3);
  const [lead, ...side] = latest;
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

        {lead && (
          <section className="bg-paper py-16 sm:py-24" aria-labelledby="latest">
            <div className="shell">
              <p className="text-[0.95rem] font-medium text-pine">Latest research</p>
              <h2 id="latest" className="display mt-2 text-[clamp(2rem,3.8vw,3.25rem)] text-ink">New from the Centre</h2>
              <div className="mt-10 grid gap-5 lg:grid-cols-12">
                <Link href={`/publications/${slugOf(lead)}`} className="group grid overflow-hidden rounded-[28px] border border-black/[0.06] bg-white sm:grid-cols-5 lg:col-span-7">
                  <span className="block min-h-[14rem] sm:col-span-2"><JournalCover p={lead} size="lg" /></span>
                  <span className="flex flex-col p-7 sm:col-span-3">
                    <span className="flex flex-wrap gap-2 text-[0.8rem] font-semibold">
                      <span className="rounded-full bg-mist px-2.5 py-1 text-pine">{lead.article_type ?? lead.type}</span>
                      {lead.pdf_url && <span className="inline-flex items-center gap-1 rounded-full bg-lime px-2.5 py-1 text-ink"><LockOpen className="size-3" /> Open access</span>}
                    </span>
                    <span className="mt-4 block font-display text-[1.45rem] font-bold leading-snug tracking-[-0.02em] text-ink group-hover:text-pine">{lead.title}</span>
                    <span className="mt-2 block text-[0.92rem] text-stone">{lead.authors.map(displayName).join(", ")}</span>
                    <span className="mt-4 line-clamp-4 text-[0.95rem] leading-relaxed text-ink/75">{lead.abstract}</span>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-6 font-semibold text-pine">Read the abstract <ArrowRight className="size-4" /></span>
                  </span>
                </Link>
                <div className="grid gap-5 lg:col-span-5">
                  {side.map((p) => (
                    <Link key={p.id} href={`/publications/${slugOf(p)}`} className="group flex overflow-hidden rounded-[24px] border border-black/[0.06] bg-white">
                      <span className="block w-28 shrink-0 sm:w-36"><JournalCover p={p} size="sm" /></span>
                      <span className="block p-5">
                        <span className="text-[0.8rem] font-semibold text-pine">{p.article_type ?? p.type} · {p.year}</span>
                        <span className="mt-1.5 block font-display text-[1.08rem] font-bold leading-snug tracking-[-0.015em] text-ink group-hover:text-pine">{p.title}</span>
                        <span className="mt-1.5 block text-[0.85rem] text-stone">{p.authors.map(displayName).join(", ")}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="bg-mist py-16 sm:py-24" aria-labelledby="archive">
          <div className="shell">
            <p className="text-[0.95rem] font-medium text-pine">Archive</p>
            <h2 id="archive" className="display mt-2 mb-8 text-[clamp(2rem,3.8vw,3.25rem)] text-ink">All research, by year</h2>
            <PublicationList items={items} people={people} pages={pages} />
            <div className="mt-12 grid gap-4 md:grid-cols-2">
              <div className="rounded-[24px] border border-black/[0.06] bg-white p-7 sm:p-9">
                <h2 className="font-display text-[1.4rem] font-bold tracking-[-0.02em] text-ink">Are you a TCoEFS researcher?</h2>
                <p className="mt-2 text-[0.975rem] leading-relaxed text-stone">
                  Send the DOI and PDF of any paper that carries the Centre&apos;s affiliation to{" "}
                  <a href="mailto:tcoefs@unijos.edu.ng" className="font-semibold text-pine">tcoefs@unijos.edu.ng</a>. It will appear here, with its abstract, and on
                  your profile.
                </p>
              </div>
              <div className="rounded-[24px] border border-black/[0.06] bg-white p-7 sm:p-9">
                <h2 className="font-display text-[1.4rem] font-bold tracking-[-0.02em] text-ink">Using this research</h2>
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
