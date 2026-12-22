import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { ButtonLink, Section } from "@/components/site/ui";
import { CtaPanel } from "@/components/site/blocks";
import { getFaqGroups } from "@/lib/content/faq-page";
import { ldJson, pageMeta } from "@/lib/seo";

export const revalidate = 86400;

export const metadata: Metadata = pageMeta({
  path: "/faq",
  title: "Questions and Answers",
  description: "How to apply, which MSc programmes and short courses run, and which Nigerian states have the most child stunting and poverty, answered by TCoEFS.",
});

export default async function FaqPage() {
  const groups = await getFaqGroups();
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: groups.flatMap((g) =>
      g.faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: [f.answer, ...(f.points ?? [])].join(" ") },
      })),
    ),
  };
  return (
    <>
      <Navbar />
      <main id="main">
        <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)} />
        <PageHero
          crumbs={[{ label: "Questions and answers" }]}
          title="Questions and answers"
          lede="Studying and training with the Centre, working with us, and what the figures say about food security in Nigeria."
        />
        <Section tone="white" className="!pt-10 sm:!pt-14">
          <div className="grid gap-x-12 gap-y-10 lg:grid-cols-12">
            <nav aria-label="Topics" className="lg:col-span-3">
              <ul className="flex flex-wrap gap-x-6 gap-y-1 lg:sticky lg:top-32 lg:block">
                {groups.map((g) => (
                  <li key={g.id}>
                    <a href={`#${g.id}`} className="inline-flex min-h-11 items-center font-semibold text-pine underline-offset-4 hover:underline">
                      {g.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="space-y-16 lg:col-span-8 lg:col-start-5">
              {groups.map((g) => (
                <section key={g.id} id={g.id} className="scroll-mt-32">
                  <h2 className="font-display text-[1.75rem] font-bold leading-tight text-ink">{g.title}</h2>
                  <div className="mt-6 border-b border-line">
                    {g.faqs.map((f) => (
                      <article key={f.question} className="border-t border-line py-7">
                        <h3 className="text-[1.1875rem] font-semibold leading-snug text-ink">{f.question}</h3>
                        <p className="mt-3 max-w-[68ch] text-[1.0625rem] leading-relaxed text-stone">{f.answer}</p>
                        {f.points && (
                          <ul className="mt-3 max-w-[68ch] list-disc space-y-1.5 pl-5 text-[1.0625rem] leading-relaxed text-stone marker:text-pine">
                            {f.points.map((p) => (
                              <li key={p}>{p}</li>
                            ))}
                          </ul>
                        )}
                        {f.links && (
                          <p className="mt-3 flex flex-wrap gap-x-6">
                            {f.links.map((l) =>
                              l.href.endsWith(".csv") ? (
                                <a key={l.href} href={l.href} download className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-pine underline-offset-4 hover:underline">
                                  {l.label} <ArrowRight aria-hidden="true" className="size-4" />
                                </a>
                              ) : (
                                <Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-pine underline-offset-4 hover:underline">
                                  {l.label} <ArrowRight aria-hidden="true" className="size-4" />
                                </Link>
                              ),
                            )}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </Section>
        <Section className="!pt-0">
          <CtaPanel
            tone="mist"
            eyebrow="Still looking?"
            title="Ask the Centre directly"
            actions={
              <ButtonLink href="/contact" variant="ink">
                Contact the Centre
              </ButtonLink>
            }
          >
            <p>Send your question and the team will reply by email.</p>
          </CtaPanel>
        </Section>
      </main>
      <Footer />
    </>
  );
}
