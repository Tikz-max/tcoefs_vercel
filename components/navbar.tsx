"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, ChevronDown, Menu, Plus, X } from "lucide-react";
import { navItems, site, socials, type NavItem } from "@/lib/site";
import { SiteSearch } from "@/components/site/site-search";
import { LanguageMenu } from "@/components/site/language-menu";

export { Navbar };

function Brand({ light = false }: { light?: boolean }) {
  const sub = light ? "text-white/75" : "text-stone";
  return (
    <Link
      href="/"
      aria-label="TETFund Centre of Excellence in Food Security (TCoEFS), University of Jos: home"
      className="flex min-w-0 shrink-0 items-center gap-2.5 sm:gap-3"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white p-1 shadow-[0_0_0_1px_rgb(12_31_22_/_0.08)]">
        <Image src="/brand/tcoefs-logo.png" alt="" width={104} height={90} priority className="h-auto w-full" />
      </span>
      <span translate="no" className="notranslate flex min-w-0 flex-col">
        <span
          className={`max-w-[9.75rem] text-balance font-display text-[0.8125rem] font-bold leading-[1.2] tracking-[-0.01em] sm:max-w-none sm:text-[0.9375rem] ${light ? "text-white" : "text-ink"}`}
        >
          TETFund Centre of Excellence<br className="hidden sm:inline" /> in Food Security (TCoEFS)
        </span>
        <span className={`mt-0.5 hidden text-[0.6875rem] leading-[1.3] sm:block ${sub}`}>University of Jos</span>
      </span>
    </Link>
  );
}

const isActive = (item: NavItem, pathname: string) =>
  item.children
    ? item.children.some((c) => !c.external && (pathname === c.href || pathname.startsWith(c.href + "/")))
    : item.href === pathname;

/**
 * Desktop: plain words on a frosted bar. Hovering a word draws a 2px line
 * under it; a word with a menu opens a frosted sheet that floats just below
 * the bar after 150ms of intent (a 6px drop and a fade, 200ms; closing
 * 120ms), with the page softly dimmed behind it. With a sheet open, the next
 * word swaps it at once.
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
    "relative flex h-9 items-center gap-1 whitespace-nowrap px-3 text-[1rem] font-semibold transition-colors duration-150 " +
    "before:pointer-events-none before:absolute before:inset-x-3 before:-bottom-0.5 before:h-0.5 before:origin-right before:scale-x-0 before:rounded-full before:bg-current before:transition-transform before:duration-150 before:ease-[cubic-bezier(.2,.8,.2,1)] " +
    "hover:before:origin-left hover:before:scale-x-100 focus-visible:before:origin-left focus-visible:before:scale-x-100";

  return (
    <div ref={rootRef} className="hidden h-full xl:flex" onMouseLeave={leave} onKeyDown={(e) => e.key === "Escape" && setOpen(null)}>
      <nav aria-label="Primary" className="flex h-full items-center">
        {navItems.map((item) => {
          const active = isActive(item, pathname);
          const on = open === item.label;
          const cls = `${word} ${on ? "text-forest before:origin-left before:scale-x-100" : active ? "text-forest" : "text-leaf hover:text-forest"}`;
          const current = active && (
            <span aria-hidden="true" className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-pine" />
          );
          if (!item.children) {
            return (
              <Link key={item.label} href={item.href!} aria-current={active ? "page" : undefined} className={cls} onMouseEnter={() => intend(null)}>
                {item.label}
                {current}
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
              <ChevronDown className={`size-3.5 opacity-60 ${on ? "rotate-180" : ""}`} />
              {current}
            </button>
          );
        })}
      </nav>

      {/* The page behind an open sheet dims a little, so the sheet reads as on top. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 bottom-0 top-0 -z-10 bg-forest/15 transition-opacity duration-200 motion-reduce:transition-none ${open ? "opacity-100" : "opacity-0"}`}
      />

      <div
        id="nav-panel"
        inert={!open}
        onMouseEnter={() => open && clear()}
        className={`absolute inset-x-0 top-full pt-2 transition-[opacity,transform,visibility] ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transform-none ${
          open ? "visible translate-y-0 opacity-100 duration-200" : "invisible -translate-y-1.5 opacity-0 duration-[120ms]"
        }`}
      >
        {panel && (
          <div className="shell">
            <div className="glass-sheet grid grid-cols-12 gap-2 rounded-[22px] p-2 text-ink">
              <div className="col-span-3 flex flex-col rounded-[16px] bg-forest/[0.05] p-6">
                <p className="font-display text-[1.375rem] font-semibold leading-tight tracking-[-0.02em] text-forest">{panel.label}</p>
                {panel.intro && <p className="mt-2 line-clamp-4 text-[0.9rem] leading-relaxed text-stone">{panel.intro}</p>}
                {panel.href && (
                  <Link
                    href={panel.href}
                    className="mt-auto inline-flex w-fit items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-[0.875rem] font-semibold text-white transition-colors duration-150 hover:bg-pine"
                  >
                    {panel.label} overview
                  </Link>
                )}
              </div>
              <ul className={`grid content-start gap-x-2 gap-y-1 px-2 py-3 ${panel.feature ? "col-span-6" : "col-span-9"} ${panel.children!.length > 3 ? (panel.feature ? "grid-cols-2" : "grid-cols-3") : "grid-cols-1"}`}>
                {panel.children!.map((child) => {
                  const here = !child.external && (pathname === child.href || pathname.startsWith(child.href + "/"));
                  const tile = `group block rounded-[14px] px-4 py-3 transition-colors duration-150 hover:bg-forest/[0.06] focus-visible:bg-forest/[0.06] ${here ? "bg-forest/[0.06]" : ""}`;
                  const inner = (
                    <>
                      <span className={`flex items-center gap-1 text-[0.95rem] font-semibold transition-colors duration-150 ${here ? "text-pine" : "text-ink group-hover:text-pine"}`}>
                        {child.label}
                        {child.external && <ArrowUpRight aria-hidden="true" className="size-3.5" />}
                      </span>
                      {child.description && <span className="mt-0.5 block text-[0.85rem] leading-snug text-stone">{child.description}</span>}
                    </>
                  );
                  return (
                    <li key={child.label}>
                      {child.external ? (
                        <a href={child.href} target="_blank" rel="noopener noreferrer" className={tile}>
                          {inner}
                        </a>
                      ) : (
                        <Link href={child.href} aria-current={here ? "page" : undefined} className={tile}>
                          {inner}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
              {panel.feature && (
                <Link href={panel.feature.href} className="group relative col-span-3 block min-h-[15rem] overflow-hidden rounded-[16px] bg-mist">
                  <Image
                    src={panel.feature.image}
                    alt={panel.feature.alt}
                    fill
                    sizes="360px"
                    className="object-cover transition-transform duration-[600ms] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.04] motion-reduce:transition-none"
                  />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
                  <span className="absolute inset-x-0 bottom-0 p-4 text-[0.95rem] font-semibold leading-snug text-white">{panel.feature.title}</span>
                </Link>
              )}
            </div>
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
      {/* The frosted bar is its own layer, so the menu sheet below can blur the page too. */}
      <div
        aria-hidden="true"
        className={`glass-bar absolute inset-0 border-b transition-[box-shadow,border-color] duration-200 ${scrolled ? "border-ink/10 shadow-[0_10px_30px_-18px_rgb(12_31_22_/_0.35)]" : "border-line"}`}
      />
      <div className="relative">
        <div className="shell flex h-[4.75rem] items-center justify-between gap-6">
          <Brand />
          <div className="flex items-center gap-3 xl:gap-5">
            <DesktopNav pathname={pathname} />
            <SiteSearch />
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
