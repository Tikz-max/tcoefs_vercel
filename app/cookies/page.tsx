import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { CookieSettingsButton } from "@/components/site/consent";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  path: "/cookies",
  title: "Cookie notice",
  description: "What the TCoEFS website stores in your browser, what it is for, and how to change your choice.",
});

const rows = [
  {
    name: "Your cookie choice",
    kind: "Strictly necessary",
    who: "This site",
    what: "Remembers which categories you allowed, in your browser's local storage, so the banner does not return on every page.",
    keep: "Until you clear it or change your choice",
  },
  {
    name: "Language choice (googtrans)",
    kind: "Functional",
    who: "This site, for Google Translate",
    what: "Set only when you choose a language other than English in the language menu, so pages stay in that language. Google's translator then loads from Google and translates the page in your browser.",
    keep: "One year, or until you choose English again",
  },
  {
    name: "Sign-in session",
    kind: "Strictly necessary",
    who: "This site",
    what: "Keeps Centre staff signed in to the site's administration pages. Visitors who do not sign in never receive it.",
    keep: "Until the staff member signs out",
  },
  {
    name: "Vercel Web Analytics and Speed Insights",
    kind: "Statistics",
    who: "Vercel",
    what: "Count page visits and measure how fast pages load. They set no cookies and record nothing that identifies you. On unless you turn statistics off.",
    keep: "No cookie is stored",
  },
  {
    name: "Facebook page timeline",
    kind: "Third-party media",
    who: "Meta (Facebook)",
    what: "Shows the Centre's Facebook posts on the Social media page. Facebook sets its own cookies once it loads, so it loads only if you allow third-party media.",
    keep: "Set by Facebook",
  },
  {
    name: "Google map",
    kind: "Third-party media",
    who: "Google",
    what: "Shows the campus map on the Contact page. Google sets its own cookies once it loads, so it loads only if you allow third-party media.",
    keep: "Set by Google",
  },
  {
    name: "YouTube films",
    kind: "Third-party media",
    who: "Google (YouTube)",
    what: "Films play from youtube-nocookie.com and load only when you press play.",
    keep: "Set by YouTube after you press play",
  },
];

export default function CookiesPage() {
  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero crumbs={[{ label: "Cookie notice" }]} title="Cookie *notice*" lede="What this site stores in your browser, what it is for, and how to change your choice." />
        <section className="bg-white pb-24 pt-12 sm:pb-28">
          <div className="shell max-w-4xl">
            <div className="space-y-4 text-[1.0625rem] leading-relaxed text-stone">
              <p>
                Cookies are small files a website stores in your browser. Some are needed for a site to work; others let a site count visits or show content
                from another service, such as a map or a social media feed. This site keeps them to a minimum and asks before loading anything from Facebook or
                Google that sets its own cookies.
              </p>
              <p>You can change your choice at any time.</p>
            </div>
            <CookieSettingsButton className="mt-6 inline-flex h-12 items-center rounded-[4px] bg-leaf px-8 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-forest" />

            <h2 className="mt-14 text-[1.5rem] font-bold text-forest">What we use</h2>
            <div tabIndex={0} role="region" aria-label="Cookies and storage used by this site" className="mt-6 overflow-x-auto rounded-[8px] border border-line focus-visible:outline-2 focus-visible:outline-pine">
              <table className="w-full min-w-[40rem] text-left text-[0.9375rem]">
                <thead className="bg-mist text-ink">
                  <tr>
                    <th scope="col" className="p-4 font-bold">Name</th>
                    <th scope="col" className="p-4 font-bold">Category</th>
                    <th scope="col" className="p-4 font-bold">Purpose</th>
                    <th scope="col" className="p-4 font-bold">How long</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line align-top text-stone">
                  {rows.map((r) => (
                    <tr key={r.name}>
                      <th scope="row" className="p-4 font-semibold text-ink">
                        {r.name}
                        <span className="mt-1 block text-[0.8125rem] font-normal text-stone">{r.who}</span>
                      </th>
                      <td className="p-4">{r.kind}</td>
                      <td className="p-4 leading-relaxed">{r.what}</td>
                      <td className="p-4">{r.keep}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 className="mt-14 text-[1.5rem] font-bold text-forest">Questions</h2>
            <p className="mt-4 text-[1.0625rem] leading-relaxed text-stone">
              Write to{" "}
              <a href={`mailto:${site.email}`} className="font-semibold text-leaf underline underline-offset-4">
                {site.email}
              </a>{" "}
              or use the{" "}
              <Link href="/contact" className="font-semibold text-leaf underline underline-offset-4">
                contact page
              </Link>
              .
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
