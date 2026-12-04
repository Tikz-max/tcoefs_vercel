import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { Portrait } from "@/components/site/profile";
import { Reveal } from "@/components/site/motion";
import { TeamDirectory } from "@/components/site/team-directory";
import { getTeam } from "@/lib/content/team";

// Team profiles can be edited from the admin; refresh at least every 5 minutes.
export const revalidate = 300;

export const metadata: Metadata = pageMeta({
  path: "/about/leadership",
  title: "Leadership and Scientific Team",
  description:
    "Meet the Director, scientific team and administrators of the TETFund Centre of Excellence in Food Security, University of Jos: experts in crop science, animal production, agricultural economics and food systems.",
});

function SectionTitle({
  id,
  title,
  intro,
}: {
  id: string;
  title: string;
  intro?: string;
}) {
  return (
    <div className="max-w-2xl">
      <h2 id={id} className="display display-lg scroll-mt-28 text-ink">
        {title}
      </h2>
      {intro && (
        <p className="mt-3 text-[1rem] leading-relaxed text-stone">{intro}</p>
      )}
    </div>
  );
}

export default async function LeadershipPage() {
  const { director, deputies, scientificTeam, supportTeam } = await getTeam();
  const leadershipCount = (director ? 1 : 0) + deputies.length;

  const jump = [
    { href: "#leadership", label: "Leadership", count: leadershipCount },
    { href: "#scientific-team", label: "Scientific team", count: scientificTeam.length },
    { href: "#support-team", label: "Administration and support", count: supportTeam.length },
  ].filter((j) => j.count > 0);

  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero
          crumbs={[{ label: "About", href: "/about" }, { label: "Leadership" }]}
          title="Our people"
          lede="The researchers, academic leaders and administrators who run the Centre's research, training and enterprise work."
          image="/field/tetfund-evaluation.webp"
          imageAlt="Centre staff and TETFund evaluators outside the Centre building"
          imagePosition="center 40%"
        >
          <nav aria-label="Sections on this page" className="mt-9">
            <ul className="grid gap-px overflow-hidden rounded-md border border-line bg-line sm:inline-grid sm:grid-flow-col">
              {jump.map((j) => (
                <li key={j.href}>
                  <a
                    href={j.href}
                    className="group flex items-baseline gap-3 bg-white px-5 py-3.5 transition-colors hover:bg-[#f7f8f5] sm:min-w-[11.5rem] sm:flex-col sm:gap-1"
                  >
                    <span className="font-display text-[1.75rem] leading-none text-ink">
                      {j.count}
                    </span>
                    <span className="text-[0.875rem] font-medium text-stone group-hover:text-pine">
                      {j.label}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </PageHero>

        {/* Leadership: Director, then the two Deputy Directors */}
        {leadershipCount > 0 && (
          <section aria-labelledby="leadership" className="bg-paper py-16 sm:py-24">
            <div className="shell">
              <SectionTitle id="leadership" title="Leadership" />

              {director && (
                <Reveal>
                  <article className="mt-10 grid gap-8 sm:mt-12 md:grid-cols-12 md:gap-12">
                    <Link
                      href={`/about/leadership/${director.slug}`}
                      className="group relative block aspect-[4/5] max-w-md overflow-hidden rounded-md bg-mist md:col-span-5 md:max-w-none"
                      aria-label={`${director.name}, full profile`}
                    >
                      <Portrait
                        profile={director}
                        priority
                        sizes="(min-width: 768px) 40vw, 100vw"
                        className="transition-transform duration-700 ease-soft group-hover:scale-[1.02] motion-reduce:transition-none"
                      />
                    </Link>
                    <div className="flex flex-col md:col-span-7 md:py-2 lg:col-span-6 lg:col-start-7">
                      <p className="text-[0.9375rem] font-semibold text-pine">
                        {director.role}
                      </p>
                      <h3 className="display display-xl mt-3 text-ink">
                        {director.name}
                      </h3>
                      {director.institution && (
                        <p className="mt-3 text-[0.9375rem] text-stone">
                          {director.institution}
                        </p>
                      )}
                      {director.featuredSummary && (
                        <p className="prose-body mt-7 max-w-[62ch] border-t border-line pt-7 text-ink/85">
                          {director.featuredSummary}
                        </p>
                      )}
                      <div className="mt-8">
                        <Link
                          href={`/about/leadership/${director.slug}`}
                          className="inline-flex h-11 items-center gap-2 rounded-md bg-forest px-5 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-leaf"
                        >
                          Read the Director&apos;s profile
                          <ArrowRight className="size-4" />
                        </Link>
                      </div>
                    </div>
                  </article>
                </Reveal>
              )}

              {deputies.length > 0 && (
                <div className="mt-16 border-t border-line pt-10 sm:mt-20">
                  <h3 className="text-[1rem] font-semibold text-ink">
                    Deputy Directors
                  </h3>
                  <ul className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-12">
                    {deputies.map((d) => (
                      <li key={d.slug}>
                        <Link
                          href={`/about/leadership/${d.slug}`}
                          className="group grid grid-cols-[6.5rem_1fr] gap-5 sm:grid-cols-[10rem_1fr] sm:gap-7"
                        >
                          <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-mist">
                            <Portrait
                              profile={d}
                              sizes="(min-width: 640px) 160px, 104px"
                              className="transition-transform duration-700 ease-soft group-hover:scale-[1.03] motion-reduce:transition-none"
                            />
                          </div>
                          <div className="min-w-0 self-center sm:self-start sm:pt-1">
                            <p className="text-[0.8125rem] font-semibold leading-snug text-pine sm:text-[0.875rem]">
                              {d.role.replace(/^Deputy Director\s*/i, "").replace(/^\((.*)\)$/, "$1") || d.role}
                            </p>
                            <h4 className="mt-1.5 font-display text-[1.375rem] font-medium leading-tight text-ink decoration-pine/40 underline-offset-[0.18em] group-hover:underline sm:text-[1.625rem]">
                              {d.name}
                            </h4>
                            {d.featuredSummary && (
                              <p className="mt-3 hidden text-[0.9375rem] leading-relaxed text-stone sm:line-clamp-4 sm:block">
                                {d.featuredSummary}
                              </p>
                            )}
                            <span className="mt-3 inline-block text-[0.875rem] font-semibold text-pine">
                              Full profile
                            </span>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Scientific team */}
        {scientificTeam.length > 0 && (
          <section aria-labelledby="scientific-team" className="border-t border-line bg-mist py-16 sm:py-24">
            <div className="shell">
              <TeamDirectory
                profiles={scientificTeam}
                label="researchers"
                heading={
                  <SectionTitle
                    id="scientific-team"
                    title="Scientific team"
                    intro="Researchers from agricultural economics, animal production, crop and plant science, veterinary medicine, environmental science, sociology and communication, who lead the Centre's research and postgraduate supervision."
                  />
                }
              />
            </div>
          </section>
        )}

        {/* Administration and support */}
        {supportTeam.length > 0 && (
          <section aria-labelledby="support-team" className="bg-paper py-16 sm:py-24">
            <div className="shell">
              <TeamDirectory
                profiles={supportTeam}
                label="staff"
                showRole
                searchable={false}
                heading={
                  <SectionTitle
                    id="support-team"
                    title="Administration and support"
                    intro="The registry, finance, audit, communication and technology staff who keep the Centre running."
                  />
                }
              />
            </div>
          </section>
        )}

      </main>
      <Footer />
    </>
  );
}
