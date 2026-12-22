import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, FileText, Mail, Phone } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Portrait } from "@/components/site/profile";
import { Contours } from "@/components/site/ui";
import { Reveal } from "@/components/site/motion";
import { getTeamProfile, getTeamProfiles } from "@/lib/content/team";
import { leadershipProfiles } from "@/lib/data/leadership";
import { getPublications, hasPage } from "@/lib/content/publications";
import { slugOf } from "@/lib/publications/shared";
import { DEFAULT_SHARE_IMAGE, breadcrumbJsonLd, ldJson, seoDescription, seoTitle } from "@/lib/seo";

export const revalidate = 300;
// Profiles added from the admin after the last build are rendered on demand.
export const dynamicParams = true;

const SITE = "https://www.tcoefs-unijos.org";

type ProfilePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const profiles = await getTeamProfiles().catch(() => leadershipProfiles);
  return profiles.map((profile) => ({ slug: profile.slug }));
}

export async function generateMetadata({
  params,
}: ProfilePageProps): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getTeamProfile(slug);
  if (!profile) return { title: "Leadership Profile" };
  const description = seoDescription(`${profile.name}, ${profile.roleAtCentre ?? profile.role} at TCoEFS, University of Jos. ${profile.specialization}.`);
  return {
    title: { absolute: seoTitle(profile.name) },
    description,
    alternates: { canonical: `/about/leadership/${profile.slug}` },
    openGraph: {
      title: profile.name,
      description,
      type: "profile",
      images: [{ url: profile.image ?? DEFAULT_SHARE_IMAGE }],
    },
  };
}

function ContentSection({
  id,
  title,
  children,
}: {
  id: string;
  index?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <Reveal as="section">
      <div id={id} className="scroll-mt-28 border-t border-line py-10">
        <h2 className="display display-sm text-ink">{title}</h2>
        <div className="mt-7">{children}</div>
      </div>
    </Reveal>
  );
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { slug } = await params;
  const profile = await getTeamProfile(slug);
  if (!profile) notFound();

  // Papers in the research repository that list this person as an author.
  const repository = (await getPublications().catch(() => [])).filter((p) => hasPage(p) && p.member_slugs.includes(profile.slug));
  const listedDois = repository.map((p) => p.doi?.toLowerCase()).filter(Boolean) as string[];
  // Other publications from the profile, without repeating those above.
  const publications = (profile.publications ?? []).filter((pub) => !listedDois.some((d) => pub.url?.toLowerCase().includes(d)));
  const links = profile.links ?? [];

  const sections = [
    profile.profileSummary?.length
      ? { id: "summary", title: "Professional summary" }
      : null,
    profile.qualifications?.length
      ? { id: "qualifications", title: "Qualifications" }
      : null,
    profile.researchInterests?.length
      ? { id: "interests", title: "Research interests" }
      : null,
    repository.length
      ? { id: "repository", title: "In the research repository" }
      : null,
    publications.length
      ? { id: "publications", title: repository.length ? "Other publications" : "Publications" }
      : null,
  ].filter(Boolean) as { id: string; title: string }[];
  const groupLabel: Record<string, string> = {
    Director: "Director",
    Deputy: "Deputy Director",
    "Scientific Team": "Scientific team",
    "Administrative & Support": "Administration and support",
    Developer: "Administration and support",
  };

  const hasContact =
    profile.email || profile.phone || profile.googleScholar || links.length > 0;

  // Structured data so search engines understand the profile.
  const personLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.roleAtCentre ?? profile.role,
    url: `${SITE}/about/leadership/${profile.slug}`,
    ...(profile.image
      ? { image: profile.image.startsWith("http") ? profile.image : `${SITE}${profile.image}` }
      : {}),
    ...(profile.email ? { email: `mailto:${profile.email}` } : {}),
    knowsAbout: profile.researchInterests ?? [],
    worksFor: {
      "@type": "Organization",
      name: "TETFund Centre of Excellence in Food Security, University of Jos",
      url: SITE,
    },
    sameAs: [profile.googleScholar, ...links.map((l) => l.url)].filter(Boolean),
  };

  return (
    <>
      <Navbar />
      <main id="main">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            ...ldJson([personLd, breadcrumbJsonLd([{ label: "Our people", href: "/about/leadership" }, { label: profile.name }], `/about/leadership/${profile.slug}`)]),
          }}
        />
        <section className="grain relative overflow-hidden bg-forest text-white">
          <Contours
            seed={profile.name.length}
            className="absolute -left-[25%] top-[-20%] h-[150%] w-[95%] text-white/[0.06]"
          />
          <div className="shell relative grid gap-x-12 gap-y-10 py-12 lg:grid-cols-12 lg:items-center lg:py-16">
            <div className="lg:col-span-7">
              <Link
                href="/about/leadership"
                className="eyebrow group inline-flex items-center gap-3 text-sage transition-colors hover:text-white"
              >
                <ArrowLeft className="size-4 transition-transform duration-500 ease-expo group-hover:-translate-x-1" />
                Back to leadership
              </Link>
              <p className="eyebrow mt-8 text-lime">{groupLabel[profile.group] ?? profile.group}</p>
              <h1 className="display display-xl mt-5">{profile.name}</h1>
              <p className="mt-6 text-[1.125rem] font-medium text-white">
                {profile.roleAtCentre ?? profile.role}
              </p>
              <p className="mt-1.5 max-w-xl text-[1rem] text-white/65">
                {profile.specialization}
              </p>
              {profile.institution && (
                <p className="mt-1.5 max-w-xl text-[0.9375rem] text-white/70">
                  {profile.institution}
                </p>
              )}
              {hasContact && (
                <ul className="mt-6 flex flex-wrap gap-2 lg:hidden">
                  {profile.email && (
                    <li>
                      <a
                        href={`mailto:${profile.email}`}
                        className="inline-flex h-11 items-center gap-2 rounded-md border border-white/40 px-4 text-[0.9375rem] font-medium text-white"
                      >
                        <Mail className="size-4" /> Email
                      </a>
                    </li>
                  )}
                  {profile.phone && (
                    <li>
                      <a
                        href={`tel:${profile.phone}`}
                        className="inline-flex h-11 items-center gap-2 rounded-md border border-white/40 px-4 text-[0.9375rem] font-medium text-white"
                      >
                        <Phone className="size-4" /> Call
                      </a>
                    </li>
                  )}
                  {profile.googleScholar && (
                    <li>
                      <a
                        href={profile.googleScholar}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-11 items-center gap-2 rounded-md border border-white/40 px-4 text-[0.9375rem] font-medium text-white"
                      >
                        <ArrowUpRight className="size-4" /> Scholar
                      </a>
                    </li>
                  )}
                </ul>
              )}
            </div>
            <div className="lg:col-span-4 lg:col-start-9">
              <div className="relative aspect-[4/5] max-w-[13rem] overflow-hidden rounded-[8px] bg-forest sm:max-w-xs lg:max-w-none">
                <Portrait
                  profile={profile}
                  priority
                  sizes="(min-width: 1024px) 32vw, 100vw"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="bg-paper py-16 sm:py-24">
          <div className="shell grid gap-x-12 gap-y-12 lg:grid-cols-12">
            <aside className="order-2 lg:order-1 lg:col-span-4">
              <div className="space-y-10 lg:sticky lg:top-28">
                <div>
                  <p className="eyebrow mb-5 text-stone">Contact</p>
                  {hasContact ? (
                    <ul className="space-y-3 text-[0.9375rem]">
                      {profile.email && (
                        <li>
                          <a
                            href={`mailto:${profile.email}`}
                            className="group inline-flex items-center gap-3 break-all text-ink"
                          >
                            <Mail className="size-4 shrink-0 text-pine" />
                            <span className="link-draw pb-0.5">
                              {profile.email}
                            </span>
                          </a>
                        </li>
                      )}
                      {profile.phone && (
                        <li>
                          <a
                            href={`tel:${profile.phone}`}
                            className="group inline-flex items-center gap-3 text-ink"
                          >
                            <Phone className="size-4 shrink-0 text-pine" />
                            <span className="link-draw pb-0.5">
                              {profile.phone}
                            </span>
                          </a>
                        </li>
                      )}
                      {profile.googleScholar && (
                        <li>
                          <a
                            href={profile.googleScholar}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-center gap-3 text-ink"
                          >
                            <ArrowUpRight className="size-4 shrink-0 text-pine" />
                            <span className="link-draw pb-0.5">
                              Google Scholar profile
                            </span>
                          </a>
                        </li>
                      )}
                      {links.map((link) => (
                        <li key={link.url}>
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-center gap-3 text-ink"
                          >
                            <ArrowUpRight className="size-4 shrink-0 text-pine" />
                            <span className="link-draw pb-0.5">{link.label}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[0.9375rem] leading-relaxed text-stone">
                      Contact details will be shown once approved for
                      publication.
                    </p>
                  )}
                </div>

                {sections.length > 0 && (
                  <nav aria-label="Profile sections" className="hidden lg:block">
                    <p className="eyebrow mb-5 text-stone">Profile sections</p>
                    <ul className="space-y-2.5 text-[0.9375rem]">
                      {sections.map((s) => (
                        <li key={s.id}>
                          <a href={`#${s.id}`} className="group text-ink">
                            <span className="link-draw pb-0.5">{s.title}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                )}
              </div>
            </aside>

            <div className="order-1 lg:order-2 lg:col-span-7 lg:col-start-6">
              {profile.profileSummary?.length ? (
                <ContentSection
                  id="summary"
                  title="Professional summary"
                >
                  <div className="space-y-5">
                    {profile.profileSummary.map((paragraph, i) => (
                      <p
                        key={paragraph}
                        className={
                          i === 0
                            ? "text-[1.1875rem] leading-relaxed text-ink"
                            : "prose-body text-stone"
                        }
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </ContentSection>
              ) : null}

              {profile.qualifications?.length ? (
                <ContentSection
                  id="qualifications"
                  title="Qualifications"
                >
                  <ul>
                    {profile.qualifications.map((qualification) => (
                      <li
                        key={qualification}
                        className="border-b border-line py-3.5 font-display text-[1.2rem] tracking-[-0.01em] text-ink first:pt-0 last:border-b-0"
                      >
                        {qualification}
                      </li>
                    ))}
                  </ul>
                </ContentSection>
              ) : null}

              {profile.researchInterests?.length ? (
                <ContentSection
                  id="interests"
                  title="Research interests"
                >
                  <ul className="flex flex-wrap gap-2">
                    {profile.researchInterests.map((interest) => (
                      <li
                        key={interest}
                        className="rounded-full border border-ink/20 px-4 py-2 text-[0.9rem] text-ink"
                      >
                        {interest}
                      </li>
                    ))}
                  </ul>
                </ContentSection>
              ) : null}

              {repository.length ? (
                <ContentSection id="repository" title="In the research repository">
                  <ul>
                    {repository.map((p) => (
                      <li key={p.id} className="border-b border-line py-4 first:pt-0 last:border-b-0">
                        <Link href={`/publications/${slugOf(p)}`} className="group flex items-start gap-3 text-ink">
                          <FileText className="mt-1 size-4 shrink-0 text-pine" />
                          <span>
                            <span className="link-draw pb-0.5 text-[1rem] leading-relaxed group-hover:text-pine">{p.title}</span>
                            <span className="mt-1 block text-[0.875rem] text-stone">
                              {[p.venue, p.year].filter(Boolean).join(", ")}
                              {p.pdf_url ? " · Open access PDF" : ""}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </ContentSection>
              ) : null}

              {publications.length ? (
                <ContentSection
                  id="publications"
                  title={repository.length ? "Other publications" : "Publications"}
                >
                  <p className="mb-5 text-[0.9375rem] text-stone">
                    Selected work associated with TCoEFS.
                  </p>
                  <ul>
                    {publications.map((pub, i) => (
                      <li
                        key={`${pub.url ?? ""}-${i}`}
                        className="border-b border-line py-4 first:pt-0 last:border-b-0"
                      >
                        {pub.url ? (
                          <a
                            href={pub.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-start gap-3 text-ink"
                          >
                            <FileText className="mt-1 size-4 shrink-0 text-pine" />
                            <span className="link-draw pb-0.5 text-[1rem] leading-relaxed">
                              {pub.title || pub.url}
                            </span>
                            <ArrowUpRight className="mt-1 size-4 shrink-0 text-stone transition-colors group-hover:text-pine" />
                          </a>
                        ) : (
                          <p className="flex items-start gap-3 text-[1rem] leading-relaxed text-ink">
                            <FileText className="mt-1 size-4 shrink-0 text-pine" />
                            {pub.title}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </ContentSection>
              ) : null}

              {sections.length === 0 && (
                <p className="prose-body border-t border-line pt-10 text-stone">
                  A full profile will be published here shortly.
                </p>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
