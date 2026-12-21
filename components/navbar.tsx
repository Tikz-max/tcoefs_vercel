"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, Plus, X } from "lucide-react";
import { navItems, site, socials, type NavItem } from "@/lib/site";
import { SiteSearch } from "@/components/site/site-search";
import { LanguageMenu } from "@/components/site/language-menu";

export { Navbar };

function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="TETFund Centre of Excellence in Food Security (TCoEFS), University of Jos: home"
      className="group flex min-w-0 shrink-0 items-center gap-3 sm:gap-3.5"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white p-1 shadow-[0_0_0_1px_rgb(12_31_22_/_0.1)] sm:size-12">
        <Image src="/brand/tcoefs-logo.png" alt="" width={104} height={90} priority className="h-auto w-full" />
      </span>
      <span aria-hidden="true" className={`hidden h-10 w-px sm:block ${light ? "bg-white/25" : "bg-ink/15"}`} />
      <span translate="no" className="notranslate flex min-w-0 flex-col">
        <span
          className={`max-w-[10rem] text-[0.8125rem] font-semibold leading-[1.22] tracking-[-0.005em] sm:max-w-none sm:text-[0.9375rem] ${light ? "text-white" : "text-forest"}`}
        >
          TETFund Centre of Excellence<br className="hidden sm:inline" /> in Food Security (TCoEFS)
        </span>
        <span className={`mt-1 hidden text-[0.75rem] leading-none sm:block ${light ? "text-white/70" : "text-stone"}`}>University of Jos</span>
      </span>
    </Link>
  );
}

const isActive = (item: NavItem, pathname: string) =>
  item.children
    ? item.children.some((c) => !c.external && (pathname === c.href || pathname.startsWith(c.href + "/")))
    : item.href === pathname;

/**
 * Desktop: the section names sit on the bar. A name with a menu opens a
 * full-width panel attached to the bar after 150ms of intent: a deep-green
 * column introduces the section, ruled lists hold its pages and a photograph
 * features one story. The page behind is dimmed and softly blurred. The open
 * or current section is marked by a bar along the bottom edge of the header.
 */
function DesktopNav({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const [shown, setShown] = useState<string | null>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(null);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const clear = () => {
    if (openTimer.current) clearTimeout(openTimer.current);
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };
  const openNow = (label: string) => {
    clear();
    setShown(label);
    setOpen(label);
  };
  const intend = (label: string | null) => {
    clear();
    if (!label) return setOpen(null);
    if (open) return openNow(label);
    openTimer.current = setTimeout(() => openNow(label), 150);
  };
  const leave = () => {
    clear();
    closeTimer.current = setTimeout(() => setOpen(null), 120);
  };

  const panel = navItems.find((i) => i.label === shown && i.children);
  const word =
    "relative flex h-full items-center gap-1.5 whitespace-nowrap px-3.5 text-[0.9375rem] font-medium transition-colors duration-150 " +
    "after:pointer-events-none after:absolute after:inset-x-3.5 after:bottom-0 after:h-[3px] after:origin-bottom after:scale-y-0 after:bg-pine after:transition-transform after:duration-200 after:ease-[cubic-bezier(.2,.8,.2,1)] " +
    "hover:text-forest focus-visible:text-forest";

  return (
    <div ref={rootRef} className="hidden h-full xl:flex" onMouseLeave={leave} onKeyDown={(e) => e.key === "Escape" && setOpen(null)}>
      <nav aria-label="Primary" className="flex h-full items-stretch">
        {navItems.map((item) => {
          const active = isActive(item, pathname);
          const on = open === item.label;
          const cls = `${word} ${on || active ? "text-forest after:scale-y-100" : "text-ink/80"}`;
          if (!item.children) {
            return (
              <Link key={item.label} href={item.href!} aria-current={active ? "page" : undefined} className={cls} onMouseEnter={() => intend(null)}>
                {item.label}
              </Link>
            );
          }
          return (
            <button
              key={item.label}
              type="button"
              aria-expanded={on}
              aria-controls="nav-panel"
              onMouseEnter={() => intend(item.label)}
              onClick={() => (on ? setOpen(null) : openNow(item.label))}
              className={cls}
            >
              {item.label}
              <ChevronDown aria-hidden="true" className={`size-3.5 opacity-55 transition-transform duration-200 ${on ? "rotate-180" : ""}`} />
            </button>
          );
        })}
      </nav>

      {/* The page behind an open panel is dimmed and softly blurred. */}
      <div aria-hidden="true" className={`nav-scrim pointer-events-none absolute inset-x-0 top-full -z-10 h-[100dvh] transition-opacity duration-300 motion-reduce:transition-none ${open ? "opacity-100" : "opacity-0"}`} />

      <div
        id="nav-panel"
        inert={!open}
        onMouseEnter={() => open && clear()}
        className={`nav-panel absolute inset-x-0 top-full overflow-hidden border-b border-line bg-white text-ink shadow-[0_24px_48px_-24px_rgb(12_31_22_/_0.45)] ${open ? "is-open" : ""}`}
      >
        {panel && (
          <div key={panel.label} className="nav-panel-inner shell grid grid-cols-12">
            <div className="relative col-span-3 bg-forest py-10 pr-10 text-white before:absolute before:inset-y-0 before:right-full before:w-[100vw] before:bg-forest">
              <p className="font-display text-[1.75rem] font-semibold leading-[1.1] tracking-[-0.02em]">{panel.label}</p>
              {panel.intro && <p className="mt-4 text-[0.9375rem] leading-relaxed text-white/75">{panel.intro}</p>}
              {panel.href && (
                <Link
                  href={panel.href}
                  className="group/ov mt-8 inline-flex items-center gap-2 border-b border-lime/60 pb-1 text-[0.9375rem] font-semibold text-white transition-colors duration-150 hover:border-lime"
                >
                  {panel.label} overview
                  <ArrowRight aria-hidden="true" className="size-4 text-lime transition-transform duration-200 group-hover/ov:translate-x-1 motion-reduce:transition-none" />
                </Link>
              )}
            </div>

            <ul
              className={`grid content-start gap-x-10 py-8 pl-10 ${panel.feature ? "col-span-6 pr-10" : "col-span-9"} ${panel.children!.length > 3 ? (panel.feature ? "grid-cols-2" : "grid-cols-3") : "grid-cols-1"}`}
            >
              {panel.children!.map((child) => {
                const here = !child.external && (pathname === child.href || pathname.startsWith(child.href + "/"));
                const Icon = child.external ? ArrowUpRight : ArrowRight;
                const inner = (
                  <>
                    <span className={`flex items-center justify-between gap-3 text-[0.9375rem] font-semibold transition-colors duration-150 ${here ? "text-pine" : "text-ink group-hover:text-pine"}`}>
                      {child.label}
                      <Icon
                        aria-hidden="true"
                        className="size-4 shrink-0 -translate-x-1 text-pine opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:transition-none"
                      />
                    </span>
                    {child.description && <span className="mt-1 block text-[0.84375rem] leading-snug text-stone">{child.description}</span>}
                  </>
                );
                const cls = "group block border-t border-line py-4";
                return (
                  <li key={child.label}>
                    {child.external ? (
                      <a href={child.href} target="_blank" rel="noopener noreferrer" className={cls}>
                        {inner}
                      </a>
                    ) : (
                      <Link href={child.href} aria-current={here ? "page" : undefined} className={cls}>
                        {inner}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>

            {panel.feature && (
              <Link href={panel.feature.href} className="group col-span-3 block border-l border-line py-8 pl-10">
                <span className="relative block aspect-[4/3] overflow-hidden bg-mist">
                  <Image
                    src={panel.feature.image}
                    alt={panel.feature.alt}
                    fill
                    sizes="320px"
                    className="object-cover transition-transform duration-[700ms] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.03] motion-reduce:transition-none"
                  />
                </span>
                <span className="mt-4 block font-display text-[1rem] font-semibold leading-snug text-ink transition-colors duration-150 group-hover:text-pine">
                  {panel.feature.title}
                </span>
                <span className="mt-2 inline-flex items-center gap-1.5 text-[0.84375rem] font-semibold text-pine">
                  Read more
                  <ArrowRight aria-hidden="true" className="size-3.5 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" />
                </span>
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function MobileMenu({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          aria-label="Open menu"
          className="grid size-11 place-items-center rounded-full border border-ink/15 text-ink transition-colors duration-150 hover:bg-mist"
        >
          <Menu className="size-5" />
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-ink/40" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-white data-[state=open]:animate-in data-[state=open]:fade-in duration-150"
        >
          <div className="flex h-[4.5rem] shrink-0 items-center justify-between border-b border-line px-[var(--gutter)]">
            <Dialog.Title className="font-display text-[1.0625rem] font-semibold text-ink">TCoEFS</Dialog.Title>
            <Dialog.Close asChild>
              <button type="button" aria-label="Close menu" className="grid size-11 place-items-center rounded-full border border-ink/15 text-ink">
                <X className="size-5" />
              </button>
            </Dialog.Close>
          </div>

          <nav aria-label="Primary" className="flex-1 px-[var(--gutter)] py-2">
            <ul className="divide-y divide-line">
              {[{ label: "Home", href: "/" } as NavItem, ...navItems].map((item) => (
                <li key={item.label}>
                  {item.children ? (
                    <>
                      <button
                        type="button"
                        aria-expanded={expanded === item.label}
                        onClick={() => setExpanded((v) => (v === item.label ? null : item.label))}
                        className="flex min-h-14 w-full items-center justify-between text-left font-display text-[1.25rem] font-medium text-ink"
                      >
                        {item.label}
                        <Plus className={`size-5 transition-transform ${expanded === item.label ? "rotate-45" : ""}`} />
                      </button>
                      {expanded === item.label && (
                        <ul className="pb-4">
                          {item.children.map((child) => (
                            <li key={child.label}>
                              {child.external ? (
                                <a href={child.href} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-1 text-[1rem] text-stone">
                                  {child.label} <ArrowUpRight className="size-3.5" />
                                </a>
                              ) : (
                                <Link
                                  href={child.href}
                                  onClick={() => setOpen(false)}
                                  className={`flex min-h-11 items-center text-[1rem] ${pathname === child.href ? "font-semibold text-pine" : "text-stone"}`}
                                >
                                  {child.label}
                                </Link>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  ) : (
                    <Link
                      href={item.href!}
                      onClick={() => setOpen(false)}
                      className={`flex min-h-14 items-center font-display text-[1.25rem] font-medium ${pathname === item.href ? "text-pine" : "text-ink"}`}
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="mt-6 flex h-12 items-center justify-center rounded-full bg-forest text-[1rem] font-semibold text-white"
            >
              Contact the Centre
            </Link>
          </nav>

          <div className="shrink-0 border-t border-line bg-mist px-[var(--gutter)] py-6 text-[0.9375rem] text-stone">
            <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              <LanguageMenu tone="light" />
              <Link href="/data" onClick={() => setOpen(false)} className="font-semibold text-leaf">Food security data</Link>
              <a href="https://www.unijos.edu.ng" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-leaf">
                University of Jos <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </a>
            </div>
            <a href={`mailto:${site.email}`} className="block font-medium text-ink">{site.email}</a>
            <a href={site.phoneHref} className="mt-1 block">{site.phone}</a>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">{s.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  // As on worldbank.org: a slim deep-green utility bar that scrolls away,
  // then the white bar with the logo on the left and the main sections on
  // the right, which stays at the top of the window.
  const utility = "inline-flex items-center gap-1 text-white/85 transition-colors hover:text-white hover:underline underline-offset-4";
  return (
    <>
      <a
        href="#main"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-2 focus-visible:z-[60] focus-visible:rounded focus-visible:bg-pine focus-visible:px-4 focus-visible:py-2 focus-visible:text-white"
      >
        Skip to main content
      </a>
      <div className="hidden bg-forest text-[0.8125rem] md:block">
        <div className="shell flex h-10 items-center justify-end gap-6">
          <a href="https://www.unijos.edu.ng" target="_blank" rel="noopener noreferrer" className={utility}>
            University of Jos <ArrowUpRight aria-hidden="true" className="size-3" />
          </a>
          <Link href="/data" className={utility}>Food security data</Link>
          <a href={site.blogUrl} target="_blank" rel="noopener noreferrer" className={utility}>
            Blog <ArrowUpRight aria-hidden="true" className="size-3" />
          </a>
          <Link href="/contact" className={utility}>Contact</Link>
          <span aria-hidden="true" className="h-4 w-px bg-white/25" />
          <LanguageMenu />
          <Link
            href="/partnerships"
            className="inline-flex h-7 items-center rounded-full bg-pine px-3.5 font-semibold text-white transition-colors hover:bg-[#0c7d48]"
          >
            Partner with us
          </Link>
        </div>
      </div>
    <header className="sticky top-0 z-50 text-ink">
      {/* The bar is its own layer, so the page can show through it softly once scrolled. */}
      <div
        aria-hidden="true"
        className={`glass-bar absolute inset-0 border-b border-line transition-[box-shadow] duration-200 ${scrolled ? "is-scrolled shadow-[0_8px_24px_-16px_rgb(12_31_22_/_0.3)]" : ""}`}
      />
      <div className="relative">
        <div className="shell flex h-[4.75rem] items-stretch justify-between gap-6">
          <Brand />
          <div className="flex items-center gap-3 xl:items-stretch xl:gap-4">
            <DesktopNav pathname={pathname} />
            <div className="flex items-center">
              <SiteSearch />
            </div>
            <div className="xl:hidden">
              <MobileMenu pathname={pathname} />
            </div>
          </div>
        </div>
      </div>
    </header>
    </>
  );
}
