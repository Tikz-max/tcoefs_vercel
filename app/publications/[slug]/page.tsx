import type { Metadata } from "next";
import "@fontsource-variable/source-serif-4/opsz.css";
import "@fontsource-variable/source-serif-4/opsz-italic.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarDays, FileText, LockOpen, Quote } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ShareEvent } from "@/components/site/event-media";
import { CiteTools } from "@/components/site/article-tools";
import { CoverFrame } from "@/components/site/journal-cover";
import { getPublication, getPublications, hasPage } from "@/lib/content/publications";
import { getTeamProfiles } from "@/lib/content/team";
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
  const description = (p.abstract ?? `${p.authors.map(displayName).join(", ")}. ${p.venue ?? ""}`).slice(0, 300);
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
    title: p.title,
    description,
    alternates: { canonical: `/publications/${slug}` },
    openGraph: { type: "article", title: p.title, description, url: `/publications/${slug}` },
    twitter: { card: "summary", title: p.title, description },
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
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
        <div className="border-b border-line bg-mist">
          <div className="shell flex flex-wrap items-center justify-between gap-3 py-3.5">
            <Link href="/publications" className="inline-flex items-center gap-2 text-[0.9rem] font-medium text-stone hover:text-ink">
              <ArrowLeft className="size-4" /> Research repository
            </Link>
            {p.venue && (
              <p className="text-[0.88rem] text-stone">
                <span className="font-serif italic text-ink">{p.venue}</span>
                {issue && <span className="hidden sm:inline"> · {issue}</span>}
              </p>
            )}
          </div>
        </div>

        <article className="shell grid gap-12 py-12 sm:py-16 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-8">
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.75rem] font-semibold uppercase tracking-[0.12em]">
              <span className="text-pine">{p.article_type ?? p.type}</span>
              {p.pdf_url && <span className="inline-flex items-center gap-1 text-[#b4570b]"><LockOpen className="size-3.5" /> Open access</span>}
              {date && <span className="inline-flex items-center gap-1.5 font-medium normal-case tracking-normal text-stone"><CalendarDays className="size-3.5" /> {date}</span>}
            </p>
            <h1 className="mt-4 font-serif text-[clamp(1.9rem,3.6vw,3rem)] font-semibold leading-[1.15] tracking-[-0.01em] text-ink">{p.title}</h1>

            {p.authors.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-x-1 gap-y-1.5 text-[1.05rem] text-ink">
                {p.authors.map((a, i) => {
                  const m = memberFor(a);
                  return (
                    <li key={a}>
                      {m ? (
                        <Link href={`/about/leadership/${m.slug}`} className="text-pine underline decoration-pine/40 underline-offset-4 hover:decoration-pine">{displayName(a)}<sup className="ml-0.5 text-[0.65rem] text-pine">●</sup></Link>
                      ) : (
                        displayName(a)
                      )}
                      {i < p.authors.length - 1 && <span className="text-stone">,</span>}
                    </li>
                  );
                })}
              </ul>
            )}
            <p className="mt-3 text-[0.88rem] text-stone">
              {members.length > 0 && <><span className="text-pine">●</span> Centre researcher. </>}
              Published with the affiliation of the TETFund Centre of Excellence in Food Security, University of Jos.
            </p>

            {p.venue && (
              <p className="mt-5 border-y border-line py-3 text-[0.95rem] text-stone">
                {p.journal_url ? (
                  <a href={p.journal_url} target="_blank" rel="noopener noreferrer" className="font-serif text-[1.02rem] italic text-ink hover:text-pine">{p.venue}</a>
                ) : (
                  <span className="font-serif text-[1.02rem] italic text-ink">{p.venue}</span>
                )}
                {issue && <span>. {issue}</span>}
                {!p.volume && p.published_on && p.published_on.length === 10 && <span>. Published online</span>}
                {p.doi && (
                  <>
                    {" · "}
                    <a href={doiUrl(p.doi)} target="_blank" rel="noopener noreferrer" className="break-all text-pine underline-offset-4 hover:underline">https://doi.org/{p.doi}</a>
                  </>
                )}
              </p>
            )}

            <div className="mt-7 flex flex-wrap gap-3">
              {p.pdf_url && (
                <a href={p.pdf_url} target="_blank" rel="noopener" className="inline-flex h-11 items-center gap-2 rounded-md bg-forest px-5 font-semibold text-white transition-colors hover:bg-leaf">
                  <FileText className="size-4" /> Download PDF
                </a>
              )}
              {link && (
                <a href={link} target="_blank" rel="noopener noreferrer" className={`inline-flex h-11 items-center gap-2 rounded-md px-5 font-semibold transition-colors ${p.pdf_url ? "border border-ink/20 text-ink hover:border-ink" : "bg-forest text-white hover:bg-leaf"}`}>
                  {p.doi ? "View at publisher" : "Journal website"} <ArrowUpRight className="size-4" />
                </a>
              )}
              <a href="#cite" className="inline-flex h-11 items-center gap-2 rounded-md border border-ink/20 px-5 font-semibold text-ink hover:border-ink">
                <Quote className="size-4" /> Cite
              </a>
            </div>

            {p.abstract && (
              <section className="mt-12" aria-labelledby="abstract">
                <h2 id="abstract" className="border-b border-line pb-2 font-serif text-[1.45rem] font-semibold text-ink">{p.article_type === "Comment" || p.type === "Book chapter" ? "Summary" : "Abstract"}</h2>
                <p className="mt-5 font-serif text-[1.12rem] leading-[1.75] text-ink/90">{p.abstract}</p>
              </section>
            )}
            {p.keywords.length > 0 && (
              <section className="mt-8">
                <h2 className="text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-stone">Keywords</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {p.keywords.map((k) => (
                    <li key={k}>
                      <Link href={`/publications?q=${encodeURIComponent(k)}`} className="inline-block rounded border border-line bg-white px-2.5 py-1 text-[0.85rem] text-ink hover:border-pine hover:text-pine">{k}</Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section id="cite" className="mt-12 scroll-mt-28">
              <h2 className="border-b border-line pb-2 font-serif text-[1.45rem] font-semibold text-ink">Cite this article</h2>
              <div className="mt-5"><CiteTools p={p} /></div>
            </section>

            <section className="mt-12 border-t border-line pt-8">
              <h2 className="text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-stone">Share</h2>
              <div className="mt-3"><ShareEvent url={url} title={p.title} /></div>
            </section>
          </div>

          <aside className="lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-28">
              <figure className="max-w-[17rem]">
                {p.pdf_url ? (
                  <a href={p.pdf_url} target="_blank" rel="noopener" className="group block" aria-label="Open the PDF">
                    <CoverFrame p={p} size="lg" className="transition-transform duration-300 group-hover:-translate-y-1" />
                  </a>
                ) : (
                  <CoverFrame p={p} size="lg" />
                )}
                {p.cover_image && (
                  <figcaption className="mt-2.5 text-[0.8rem] text-stone">
                    {p.type === "Book chapter" ? "Book cover" : p.pdf_url ? "First page. Select to open the PDF." : "First page"}
                  </figcaption>
                )}
              </figure>
              <div className="rounded-md border border-line bg-white">
                <h2 className="border-b border-line px-5 py-3 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-stone">Article information</h2>
                <dl className="divide-y divide-line text-[0.9rem]">
                  {p.venue && <div className="px-5 py-3"><dt className="text-[0.8rem] text-stone">{p.type === "Book chapter" ? "Book" : "Journal"}</dt><dd className="font-serif italic text-ink">{p.venue}</dd></div>}
                  {issue && <div className="px-5 py-3"><dt className="text-[0.8rem] text-stone">Issue</dt><dd className="text-ink">{issue}</dd></div>}
                  {date && <div className="px-5 py-3"><dt className="text-[0.8rem] text-stone">Published</dt><dd className="text-ink">{date}</dd></div>}
                  {p.doi && (
                    <div className="px-5 py-3"><dt className="text-[0.8rem] text-stone">DOI</dt><dd><a href={doiUrl(p.doi)} target="_blank" rel="noopener noreferrer" className="break-all text-pine underline-offset-4 hover:underline">{p.doi}</a></dd></div>
                  )}
                  <div className="px-5 py-3">
                    <dt className="text-[0.8rem] text-stone">Access</dt>
                    <dd className="text-ink">{p.pdf_url ? (p.license ? `Open access under ${p.license}. Free to read and share with credit to the authors.` : "Open access. Free to read and download.") : "Available from the publisher. For a copy, contact the authors or the Centre."}</dd>
                  </div>
                </dl>
              </div>
              {!p.pdf_url && (
                <a href={`mailto:tcoefs@unijos.edu.ng?subject=${encodeURIComponent(`Copy of: ${p.title}`)}`} className="block rounded-md border border-line bg-[#fbfaf6] p-5 text-[0.9rem] text-ink hover:border-pine">
                  <span className="font-semibold">Request a copy</span>
                  <span className="mt-1 block text-stone">Email the Centre and we will put you in touch with the authors.</span>
                </a>
              )}
            </div>
          </aside>
        </article>

        {related.length > 0 && (
          <section className="border-t border-line bg-white py-14 sm:py-20">
            <div className="shell">
              <div className="flex items-end justify-between gap-4 border-b-2 border-ink pb-3">
                <h2 className="font-serif text-[clamp(1.5rem,2.6vw,2rem)] font-semibold text-ink">More from the repository</h2>
                <Link href="/publications" className="text-[0.9rem] font-semibold text-pine underline-offset-4 hover:underline">All research</Link>
              </div>
              <ul className="mt-8 grid gap-8 md:grid-cols-3">
                {related.map((r) => (
                  <li key={r.id}>
                    <Link href={`/publications/${slugOf(r)}`} className="group grid grid-cols-[4.5rem_1fr] gap-4">
                      <CoverFrame p={r} size="sm" />
                      <span>
                        <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-pine">{r.article_type ?? r.type}</span>
                        <span className="mt-1 block font-serif text-[1.02rem] font-semibold leading-snug text-ink group-hover:text-pine">{r.title}</span>
                        <span className="mt-1.5 block font-serif text-[0.85rem] italic text-stone">{r.venue}{r.year ? `, ${r.year}` : ""}</span>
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
