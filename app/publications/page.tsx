import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { PublicationList } from "@/components/site/publication-list";
import { getPublications } from "@/lib/content/publications";
import { getTeamProfiles } from "@/lib/content/team";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Publications",
  description:
    "Research publications by scientists of the TETFund Centre of Excellence in Food Security, University of Jos, with DOIs and ready-to-copy citations.",
};

export default async function PublicationsPage() {
  const [items, team] = await Promise.all([getPublications(), getTeamProfiles()]);
  const people = team.map((p) => ({ slug: p.slug, name: p.name }));
  const researchers = new Set(items.flatMap((i) => i.member_slugs)).size;

  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero
          crumbs={[{ label: "Research", href: "/programmes/research-innovation" }, { label: "Publications" }]}
          title="Publications"
          lede="Research by the Centre's scientists, with DOIs where they exist and citations you can copy in APA or BibTeX."
          image="/field/lab-microscope.webp"
          imageAlt="A trainee looking into a microscope"
          imagePosition="center 40%"
          meta={[`${items.length} records`, `${researchers} researchers`, "APA and BibTeX"]}
        />
        <section className="bg-mist py-16 sm:py-24">
          <div className="shell">
            <PublicationList items={items} people={people} />
            <div className="mt-12 rounded-[24px] border border-black/[0.06] bg-white p-7 sm:p-9">
              <h2 className="font-display text-[1.4rem] font-bold tracking-[-0.02em] text-ink">Are you a TCoEFS researcher?</h2>
              <p className="mt-2 max-w-2xl text-[0.975rem] leading-relaxed text-stone">
                Send the DOI (or link) of any publication associated with the Centre to{" "}
                <a href="mailto:tcoefs@unijos.edu.ng" className="font-semibold text-pine">tcoefs@unijos.edu.ng</a>. It will be added here and on your
                profile. Reports, proposals and training materials are in{" "}
                <Link href="/resources" className="font-semibold text-pine">Resources</Link>.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
