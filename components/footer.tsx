import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Facebook, Instagram, Linkedin, Youtube } from "lucide-react";
import { CapsTitle } from "@/components/site/ui";

const SOCIAL_ICON = { LinkedIn: Linkedin, Facebook, Instagram, YouTube: Youtube } as Record<string, typeof Facebook>;
import { navItems, site, socials } from "@/lib/site";
import { SpotlightRail } from "@/components/site/spotlight-rail";
import { NewsletterSignup } from "@/components/site/newsletter-signup";
import { CookieSettingsButton } from "@/components/site/consent";

/** Footer: a call to work together, then the full sitemap, built from the navigation. */
export function Footer() {
  const columns = navItems.filter((i) => i.children);
  const singles = navItems.filter((i) => !i.children);

  return (
    <>
    <SpotlightRail />
    <footer className="bg-forest text-white">
      {/* Work with us */}
      <div className="border-b border-white/12">
        <div className="shell grid gap-8 py-14 sm:py-16 lg:grid-cols-12 lg:items-end">
          <h2 className="display title-caps text-[clamp(1.75rem,2.9vw,2.5rem)] lg:col-span-7">
            <CapsTitle text="*Fund research, host a student,* or build a programme with us." />
          </h2>
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <Link
              href="/partnerships"
              className="inline-flex h-12 items-center rounded-full bg-white px-8 text-[0.9375rem] font-bold text-leaf transition-colors hover:bg-mist active:scale-[.985]"
            >
              Partner with the Centre
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-12 items-center rounded-full border-2 border-white/80 px-8 text-[0.9375rem] font-bold text-white transition-colors hover:bg-white hover:text-leaf active:scale-[.985]"
            >
              Contact us
            </Link>
          </div>
        </div>
      </div>

      {/* Stay in touch */}
      <div className="border-b border-white/12">
        <div className="shell grid grid-cols-1 gap-6 py-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <h2 className="display title-caps text-[1.5rem]"><CapsTitle text="Stay in *touch*" /></h2>
            <p className="mt-1 max-w-lg text-white/70">Get the Centre&apos;s newsletter and hear about trainings, webinars and events first.</p>
          </div>
          <div className="lg:col-span-6"><NewsletterSignup source="footer" /></div>
        </div>
      </div>

      {/* Sitemap */}
      <div className="shell grid gap-x-8 gap-y-12 py-14 sm:grid-cols-2 lg:grid-cols-12">
        <div className="sm:col-span-2 lg:col-span-4">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="grid size-14 place-items-center rounded bg-white p-1.5">
              <Image src="/brand/tcoefs-logo.png" alt="" width={104} height={90} className="h-auto w-full" />
            </span>
            <span className="font-display text-[1.0625rem] font-semibold leading-tight">
              TETFund Centre of Excellence
              <br />
              in Food Security
            </span>
          </Link>
          <address className="mt-6 not-italic text-[0.9375rem] leading-relaxed text-white/75">
            {site.address.map((line) => (
              <span key={line} className="block">{line}</span>
            ))}
            <a href={`mailto:${site.email}`} className="mt-3 block text-white hover:underline">{site.email}</a>
            <a href={site.phoneHref} className="block text-white/75 hover:text-white">{site.phone}</a>
          </address>
          <ul className="mt-6 flex flex-wrap gap-2.5">
            {socials.map((s) => {
              const Icon = SOCIAL_ICON[s.label];
              return (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`TCoEFS on ${s.label}`}
                    className="grid size-10 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white hover:text-forest"
                  >
                    {Icon ? <Icon aria-hidden="true" className="size-[1.125rem]" /> : <span className="text-[0.75rem] font-bold">{s.label.slice(0, 2)}</span>}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        {columns.map((col) => (
          <nav key={col.label} aria-label={col.label} className="lg:col-span-2">
            <h3 className="eyebrow text-white">{col === columns[columns.length - 1] ? "News and more" : col.label}</h3>
            <ul className="mt-4 space-y-2.5">
              {col.children!.map((c) => (
                <li key={c.label}>
                  {c.external ? (
                    <a href={c.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[0.9375rem] text-white/70 hover:text-white">
                      {c.label} <ArrowUpRight className="size-3.5" />
                    </a>
                  ) : (
                    <Link href={c.href} className="text-[0.9375rem] text-white/70 hover:text-white">{c.label}</Link>
                  )}
                </li>
              ))}
              {col === columns[columns.length - 1] && (
                <>
                  {singles.map((p) => (
                    <li key={p.label}>
                      <Link href={p.href!} className="text-[0.9375rem] text-white/70 hover:text-white">{p.label}</Link>
                    </li>
                  ))}
                  <li><Link href="/faq" className="text-[0.9375rem] text-white/70 hover:text-white">Questions and answers</Link></li>
                  <li><Link href="/contact" className="text-[0.9375rem] text-white/70 hover:text-white">Contact</Link></li>
                </>
              )}
            </ul>
          </nav>
        ))}

      </div>

      {/* Funder and host */}
      <div className="border-t border-white/12">
        <div className="shell flex flex-col gap-6 py-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <span className="text-[0.8125rem] text-white/60">Funded by</span>
            <span className="rounded bg-white px-3 py-2">
              <Image src="/partners/color/tetfund.png" alt="Tertiary Education Trust Fund (TETFund)" width={120} height={36} className="h-7 w-auto" />
            </span>
            <span className="text-[0.8125rem] text-white/60">Hosted by</span>
            <span className="rounded bg-white px-3 py-2">
              <Image src="/partners/color/university-of-jos.png" alt="University of Jos" width={140} height={36} className="h-7 w-auto" />
            </span>
          </div>
          <div className="flex flex-col gap-2 text-[0.8125rem] text-white/55 md:items-end">
            <p className="flex flex-wrap gap-x-5 gap-y-1">
              <Link href="/cookies" className="hover:text-white hover:underline">Cookie notice</Link>
              <CookieSettingsButton className="hover:text-white hover:underline" />
            </p>
            <p>© {new Date().getFullYear()} TETFund Centre of Excellence in Food Security, University of Jos.</p>
          </div>
        </div>
      </div>
    </footer>
    </>
  );
}

export default Footer;
