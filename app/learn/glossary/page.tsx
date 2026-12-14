import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/ui";
import { GlossaryList } from "@/components/learn/glossary-list";
import { GLOSSARY_SORTED } from "@/lib/content/glossary";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  path: "/learn/glossary",
  title: "Food Security Glossary: Stunting, Wasting, MPI and More",
  description:
    "Plain-language definitions of the food security, nutrition, poverty and livestock terms used by the TETFund Centre of Excellence in Food Security, University of Jos: stunting, wasting, undernourishment, food insecurity, multidimensional poverty, food inflation and more.",
  keywords: ["stunting meaning", "wasting definition", "food security definition", "multidimensional poverty index", "food inflation Nigeria meaning"],
});

export default function GlossaryPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    name: "TCoEFS food security glossary",
    url: "https://www.tcoefs-unijos.org/learn/glossary",
    hasDefinedTerm: GLOSSARY_SORTED.map((g) => ({
      "@type": "DefinedTerm",
      name: g.term,
      description: g.short,
      url: `https://www.tcoefs-unijos.org/learn/glossary#${g.id}`,
    })),
  };
  return (
    <>
      <Navbar />
      <main id="main">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <PageHero
          crumbs={[{ label: "Learning hub", href: "/learn" }, { label: "Glossary" }]}
          title="Food security, *in plain words.*"
          lede="What the terms in our data, lessons and reports mean, from stunting and wasting to multidimensional poverty and food inflation. Wherever a word has a dotted underline on this site, tap or hover over it for its definition."
          meta={[`${GLOSSARY_SORTED.length} terms`, "Sources: WHO, FAO, OPHI and UNDP, NBS"]}
        />
        <Section tone="white" className="!pt-6">
          <div className="mx-auto max-w-5xl">
            <GlossaryList />
            <p className="mt-10 border-t border-line pt-6 text-[0.9375rem] text-stone">
              Put the terms to work on the{" "}
              <Link href="/data" className="font-semibold text-leaf hover:underline">
                food security data
              </Link>{" "}
              pages, or in the{" "}
              <Link href="/learn" className="font-semibold text-leaf hover:underline">
                learning hub
              </Link>
              .
            </p>
          </div>
        </Section>
      </main>
      <Footer />
    </>
  );
}
