import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, BookOpen, CalendarDays, FileText, LockOpen, Quote } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ShareEvent } from "@/components/site/event-media";
import { CiteTools } from "@/components/site/article-tools";
import { JournalCover } from "@/components/site/journal-cover";
import { getPublication, getPublications, hasPage } from "@/lib/content/publications";
import { getTeamProfiles } from "@/lib/content/team";
import { breadcrumbJsonLd, ldJson, seoDescription, seoTitle } from "@/lib/seo";
import { doiUrl, linkOf, slugOf, type PublicationRecord } from "@/lib/publications/shared";

const SITE = "https://www.tcoefs-unijos.org";

export const revalidate = 300;
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPublications()).filter(hasPage).map((p) => ({ slug: slugOf(p) }));
}

/** "Ameji, N. O." -> "N. O. Ameji" */
const displayName = (a: string) => (a.includes(",") ? `${a.split(",").slice(1).join(",").trim()} ${a.split(",")[0].trim()}` : a);

function dateLabel(p: PublicationRecord) {
  const d = p.published_on;
  if (!d || d.length === 4) return p.year ? String(p.year) : null;
  const [y, m, day] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, day || 1)).toLocaleDateString("en-GB", { ...(day ? { day: "numeric" } : {}), month: "long", year: "numeric", timeZone: "UTC" });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPublication(slug);
  if (!p) return { title: "Publication" };
  const description = seoDescription(p.abstract ?? `${p.authors.map(displayName).join(", ")}. ${p.venue ?? ""}`);
  const [first, last] = (p.pages ?? "").split(/[-–]/).map((s) => s.trim());
  // Google Scholar reads these tags.
  const scholar: Record<string, string | string[]> = {
    citation_title: p.title,
    citation_author: p.authors,
    ...(p.published_on || p.year ? { citation_publication_date: (p.published_on ?? String(p.year)).replace(/-/g, "/") } : {}),
    ...(p.venue ? { [p.type === "Book chapter" ? "citation_inbook_title" : "citation_journal_title"]: p.venue } : {}),
    ...(p.volume ? { citation_volume: p.volume } : {}),
    ...(p.issue ? { citation_issue: p.issue } : {}),
    ...(first ? { citation_firstpage: first } : {}),
    ...(last ? { citation_lastpage: last } : {}),
    ...(p.doi ? { citation_doi: p.doi } : {}),
    ...(p.pdf_url ? { citation_pdf_url: `${SITE}${p.pdf_url}` } : {}),
    ...(p.keywords.length ? { citation_keywords: p.keywords.join("; ") } : {}),
  };
  return {
    title: { absolute: seoTitle(p.title) },
    description,
    alternates: { canonical: `/publications/${slug}` },
    openGraph: { type: "article", title: p.title, description, url: `/publications/${slug}` },
    twitter: { card: "summary_large_image", title: p.title, description },
    other: scholar,
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const p = await getPublication(slug);
  if (!p) notFound();
  const [all, team] = await Promise.all([getPublications(), getTeamProfiles()]);
  const url = `${SITE}/publications/${slug}`;
  const link = linkOf(p);
  const date = dateLabel(p);
  const members = p.member_slugs.map((s) => team.find((t) => t.slug === s)).filter(Boolean) as { slug: string; name: string }[];
  const memberFor = (author: string) => {
    const family = author.split(",")[0].trim().toLowerCase();
    return members.find((m) => m.name.toLowerCase().split(/\s+/).includes(family));
  };
  const issue = [p.volume && `Volume ${p.volume}`, p.issue && `Issue ${p.issue}`, p.pages && `Pages ${p.pages}`].filter(Boolean).join(", ");
  const related = all.filter((x) => hasPage(x) && x.id !== p.id).slice(0, 3);

  const ld = {
    "@context": "https://schema.org",
    "@type": p.type === "Book chapter" ? "Chapter" : "ScholarlyArticle",
    headline: p.title,
    name: p.title,
    author: p.authors.map((a) => ({ "@type": "Person", name: displayName(a) })),
    ...(p.published_on || p.year ? { datePublished: p.published_on ?? String(p.year) } : {}),
    ...(p.abstract ? { abstract: p.abstract } : {}),
    ...(p.keywords.length ? { keywords: p.keywords.join(", ") } : {}),
    ...(p.venue ? { isPartOf: { "@type": p.type === "Book chapter" ? "Book" : "Periodical", name: p.venue } } : {}),
    ...(p.doi ? { sameAs: doiUrl(p.doi), identifier: { "@type": "PropertyValue", propertyID: "DOI", value: p.doi } } : {}),
    sourceOrganization: { "@type": "Organization", name: "TETFund Centre of Excellence in Food Security, University of Jos", url: SITE },
    url,
  };

  return (
    <>
      <Navbar />
      <main id="main" className="bg-paper">
        <script type="application/ld+json" dangerouslySetInnerHTML={ldJson([ld, breadcrumbJsonLd([{ label: "Research repository", href: "/publications" }, { label: p.title }], `/publications/${slug}`)])} />
        <div className="border-b border-line bg-mist">
          <div className="shell py-4">
            <Link href="/publications" className="inline-flex items-center gap-2 text-[0.9rem] font-medium text-stone hover:text-ink">
              <ArrowLeft className="size-4" /> Research repository
            </Link>
          </div>
        </div>

        <article className="shell grid gap-12 py-12 sm:py-16 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2 text-[0.82rem] font-semibold">
              <span className="rounded-full bg-forest px-3 py-1 text-white">{p.article_type ?? p.type}</span>
              {p.pdf_url && <span className="inline-flex items-center gap-1 rounded-full bg-lime px-3 py-1 text-ink"><LockOpen className="size-3.5" /> Open access</span>}
              {date && <span className="inline-flex items-center gap-1.5 text-stone"><CalendarDays className="size-3.5" /> {date}</span>}
            </div>
            <h1 className="mt-5 font-display text-[clamp(1.8rem,3.4vw,2.9rem)] font-bold leading-[1.1] tracking-[-0.025em] text-ink">{p.title}</h1>

            {p.authors.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-x-1 gap-y-1.5 text-[1.02rem] text-ink">
                {p.authors.map((a, i) => {
                  const m = memberFor(a);
                  return (
                    <li key={a}>
                      {m ? (
                        <Link href={`/about/leadership/${m.slug}`} className="font-semibold text-pine underline-offset-4 hover:underline">{displayName(a)}</Link>
                      ) : (
                        displayName(a)
                      )}
                      {i < p.authors.length - 1 && <span className="text-stone">,</span>}
                    </li>
                  );
                })}
              </ul>
            )}
            <p className="mt-3 text-[0.9rem] text-stone">
              Published with the affiliation of the TETFund Centre of Excellence in Food Security, University of Jos.
              {members.length > 0 && " Names in green are Centre researchers."}
            </p>

            {p.venue && (
              <p className="mt-6 flex items-start gap-2.5 text-[1rem] text-ink">
                <BookOpen className="mt-1 size-4 shrink-0 text-pine" />
                <span>
                  {p.journal_url ? (
                    <a href={p.journal_url} target="_blank" rel="noopener noreferrer" className="font-semibold italic hover:text-pine">{p.venue}</a>
                  ) : (
                    <span className="font-semibold italic">{p.venue}</span>
                  )}
                  {issue && <span className="text-stone">. {issue}</span>}
                  {!p.volume && p.published_on && p.published_on.length === 10 && <span className="text-stone">. Published online</span>}
                </span>
              </p>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              {p.pdf_url && (
                <a href={p.pdf_url} target="_blank" rel="noopener" className="inline-flex h-12 items-center gap-2 rounded-full bg-forest px-6 font-semibold text-white transition-colors hover:bg-leaf">
                  <FileText className="size-4" /> Download PDF
                </a>
              )}
              {link && (
                <a href={link} target="_blank" rel="noopener noreferrer" className={`inline-flex h-12 items-center gap-2 rounded-full px-6 font-semibold transition-colors ${p.pdf_url ? "border border-ink/20 text-ink hover:border-ink" : "bg-forest text-white hover:bg-leaf"}`}>
                  {p.doi ? "Read at the publisher" : "Journal website"} <ArrowUpRight className="size-4" />
                </a>
              )}
              <a href="#cite" className="inline-flex h-12 items-center gap-2 rounded-full border border-ink/20 px-6 font-semibold text-ink hover:border-ink">
                <Quote className="size-4" /> Cite
              </a>
            </div>

            {p.abstract && (
              <section className="mt-12" aria-labelledby="abstract">
                <h2 id="abstract" className="font-display text-[1.4rem] font-bold tracking-[-0.02em] text-ink">{p.article_type === "Comment" || p.type === "Book chapter" ? "Summary" : "Abstract"}</h2>
                <p className="mt-4 text-[1.06rem] leading-[1.75] text-ink/85">{p.abstract}</p>
              </section>
            )}
            {p.keywords.length > 0 && (
              <section className="mt-8">
                <h2 className="text-[0.95rem] font-semibold text-ink">Keywords</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {p.keywords.map((k) => (
                    <li key={k}>
                      <Link href={`/publications?q=${encodeURIComponent(k)}`} className="inline-block rounded-full bg-mist px-3 py-1 text-[0.85rem] font-medium text-ink hover:bg-lime">{k}</Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section id="cite" className="mt-12 scroll-mt-28">
              <h2 className="font-display text-[1.4rem] font-bold tracking-[-0.02em] text-ink">How to cite</h2>
              <div className="mt-4"><CiteTools p={p} /></div>
            </section>

            <section className="mt-12 border-t border-line pt-8">
              <h2 className="text-[0.95rem] font-semibold text-ink">Share this article</h2>
              <div className="mt-3"><ShareEvent url={url} title={p.title} /></div>
            </section>
          </div>

          <aside className="lg:col-span-4">
            <div className="space-y-5 lg:sticky lg:top-28">
              {p.pdf_url ? (
                <a href={p.pdf_url} target="_blank" rel="noopener" aria-label="Open the PDF" className="block aspect-[3/4] max-w-[18rem] overflow-hidden rounded-[6px] transition-transform duration-300 hover:-translate-y-1">
                  <JournalCover p={p} size="lg" />
                </a>
              ) : (
                <div className="aspect-[3/4] max-w-[18rem] overflow-hidden rounded-[6px]">
                  <JournalCover p={p} size="lg" />
                </div>
              )}
              <dl className="space-y-4 rounded-[6px] border border-black/[0.06] bg-white p-6 text-[0.92rem]">
                {p.doi && (
                  <div><dt className="font-semibold text-ink">DOI</dt><dd><a href={doiUrl(p.doi)} target="_blank" rel="noopener noreferrer" className="break-all text-pine underline-offset-4 hover:underline">{p.doi}</a></dd></div>
                )}
                {p.venue && <div><dt className="font-semibold text-ink">{p.type === "Book chapter" ? "Book" : "Journal"}</dt><dd className="text-stone">{p.venue}</dd></div>}
                {issue && <div><dt className="font-semibold text-ink">Issue</dt><dd className="text-stone">{issue}</dd></div>}
                {date && <div><dt className="font-semibold text-ink">Published</dt><dd className="text-stone">{date}</dd></div>}
                <div>
                  <dt className="font-semibold text-ink">Access</dt>
                  <dd className="text-stone">{p.pdf_url ? (p.license ? `Open access, ${p.license}. Free to read and share with credit to the authors.` : "Open access. Free to read and download.") : "Available from the publisher. For a copy, contact the authors or the Centre."}</dd>
                </div>
              </dl>
              {!p.pdf_url && (
                <a href={`mailto:tcoefs@unijos.edu.ng?subject=${encodeURIComponent(`Copy of: ${p.title}`)}`} className="block rounded-[6px] bg-mist p-5 text-[0.92rem] text-ink hover:bg-lime">
                  <span className="font-semibold">Request a copy</span>
                  <span className="mt-1 block text-stone">Email the Centre and we will put you in touch with the authors.</span>
                </a>
              )}
            </div>
          </aside>
        </article>

        {related.length > 0 && (
          <section className="border-t border-line bg-mist py-14 sm:py-20">
            <div className="shell">
              <div className="flex items-end justify-between gap-4">
                <h2 className="display text-[clamp(1.75rem,3vw,2.5rem)] text-ink">More from the repository</h2>
                <Link href="/publications" className="font-semibold text-pine underline-offset-4 hover:underline">All research</Link>
              </div>
              <ul className="mt-8 grid gap-4 md:grid-cols-3">
                {related.map((r) => (
                  <li key={r.id}>
                    <Link href={`/publications/${slugOf(r)}`} className="group flex h-full flex-col overflow-hidden rounded-[8px] border border-black/[0.06] bg-white">
                      <span className="block h-44"><JournalCover p={r} size="sm" /></span>
                      <span className="block p-5">
                        <span className="block font-display text-[1.05rem] font-bold leading-snug tracking-[-0.015em] text-ink group-hover:text-pine">{r.title}</span>
                        <span className="mt-2 block text-[0.85rem] text-stone">{r.authors.map(displayName).join(", ")}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
