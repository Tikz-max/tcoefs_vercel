"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, ChevronDown, Menu, Plus, X } from "lucide-react";
import { navItems, site, socials, type NavItem } from "@/lib/site";
import { SiteSearch } from "@/components/site/site-search";

export { Navbar };

function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" aria-label="TCoEFS, University of Jos: home" className="flex shrink-0 items-center gap-3">
      <span className="grid size-11 place-items-center rounded-full bg-white p-1 shadow-[0_0_0_1px_rgb(12_31_22_/_0.08)]">
        <Image src="/brand/tcoefs-logo.png" alt="" width={104} height={90} priority className="h-auto w-full" />
      </span>
      <span className="flex flex-col leading-[1.15]">
        <span className={`font-display text-[1.125rem] font-bold tracking-[-0.02em] ${light ? "text-white" : "text-ink"}`}>
          TCoEFS
        </span>
        <span className={`hidden text-[0.75rem] leading-tight sm:block ${light ? "text-white/75" : "text-stone"}`}>
          University of Jos
        </span>
      </span>
    </Link>
  );
}

const isActive = (item: NavItem, pathname: string) =>
  item.children
    ? item.children.some((c) => !c.external && (pathname === c.href || pathname.startsWith(c.href + "/")))
    : item.href === pathname;

/** Desktop: top-level items; a full-width panel opens under the bar. */
function DesktopNav({ pathname, light = false }: { pathname: string; light?: boolean }) {
  const [open, setOpen] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setOpen(null);
  }, [pathname]);

  const show = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(label);
  };
  const hide = () => {
    closeTimer.current = setTimeout(() => setOpen(null), 140);
  };

  const current = navItems.find((i) => i.label === open && i.children);

  return (
    <div
      className="hidden h-full xl:flex"
      onMouseLeave={hide}
      onKeyDown={(e) => e.key === "Escape" && setOpen(null)}
    >
      <nav aria-label="Primary" className="flex h-full items-center gap-0.5">
        {navItems.map((item) => {
          const active = isActive(item, pathname);
          const on = open === item.label;
          const cls = `flex h-9 items-center gap-1 whitespace-nowrap rounded-full px-3.5 text-[0.9rem] font-medium transition-colors duration-200 ${
            light
              ? on || active
                ? "bg-white/15 text-white"
                : "text-white/85 hover:bg-white/10 hover:text-white"
              : on
                ? "bg-mist text-ink"
                : active
                  ? "bg-mist text-pine"
                  : "text-ink/80 hover:bg-mist hover:text-ink"
          }`;
          if (!item.children) {
            return (
              <Link key={item.label} href={item.href!} className={cls} onMouseEnter={() => show("")}>
                {item.label}
              </Link>
            );
          }
          return (
            <button
              key={item.label}
              type="button"
              aria-expanded={open === item.label}
              aria-controls="mega-panel"
              onMouseEnter={() => show(item.label)}
              onClick={() => setOpen((v) => (v === item.label ? null : item.label))}
              className={cls}
            >
              {item.label}
              <ChevronDown className={`size-3.5 opacity-60 transition-transform duration-200 ${open === item.label ? "rotate-180" : ""}`} />
            </button>
          );
        })}
      </nav>

      {current && (
        <div
          id="mega-panel"
          onMouseEnter={() => show(current.label)}
          className="absolute inset-x-0 top-full border-b border-line bg-white text-ink shadow-[0_30px_60px_-30px_rgb(12_31_22_/_0.3)] animate-in fade-in slide-in-from-top-1 duration-200"
        >
          <div className="shell grid grid-cols-12 gap-10 py-10">
            <div className="col-span-3">
              <p className="font-display text-[1.5rem] font-medium leading-tight tracking-[-0.02em] text-ink">
                {current.label}
              </p>
              {current.intro && (
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-stone">{current.intro}</p>
              )}
              {current.href && (
                <Link href={current.href} className="mt-5 inline-block text-[0.9375rem] font-semibold text-pine underline-offset-4 hover:underline">
                  Go to {current.label.toLowerCase()}
                </Link>
              )}
            </div>
            <ul className={`col-span-5 grid content-start gap-x-8 ${current.children!.length > 3 ? "grid-cols-2" : "grid-cols-1"}`}>
              {current.children!.map((child) => {
                const inner = (
                  <>
                    <span className="flex items-center gap-1 text-[1rem] font-semibold text-ink group-hover:text-pine">
                      {child.label}
                      {child.external && <ArrowUpRight className="size-3.5" />}
                    </span>
                    {child.description && (
                      <span className="mt-1 block text-[0.875rem] leading-snug text-stone">{child.description}</span>
                    )}
                  </>
                );
                return (
                  <li key={child.label} className="border-t border-line">
                    {child.external ? (
                      <a href={child.href} target="_blank" rel="noopener noreferrer" className="group block py-4">
                        {inner}
                      </a>
                    ) : (
                      <Link href={child.href} className="group block py-4">
                        {inner}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
            {current.feature && (
              <Link href={current.feature.href} className="group col-span-4 block">
                <span className="relative block aspect-[16/9] overflow-hidden rounded bg-mist">
                  <Image
                    src={current.feature.image}
                    alt={current.feature.alt}
                    fill
                    sizes="30vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </span>
                <span className="mt-3 block text-[0.9375rem] font-semibold text-ink group-hover:text-pine">
                  {current.feature.title}
                </span>
              </Link>
            )}
          </div>
        </div>
      )}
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
          className="grid size-10 place-items-center rounded-full border border-current/20"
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
              <button type="button" aria-label="Close menu" className="grid size-11 place-items-center rounded border border-line text-ink">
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
              className="mt-6 flex h-12 items-center justify-center rounded bg-forest text-[1rem] font-semibold text-white"
            >
              Contact the Centre
            </Link>
          </nav>

          <div className="shrink-0 border-t border-line bg-mist px-[var(--gutter)] py-6 text-[0.9375rem] text-stone">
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
  const overlay = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      setPastHero(window.scrollY > window.innerHeight * 0.75);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // On the homepage the bar sits transparent over the photograph until the
  // visitor scrolls past it.
  const light = overlay && !pastHero;

  return (
    <header
      className={`${overlay ? "fixed inset-x-0" : "sticky"} top-0 z-50 transition-[background-color,box-shadow,color] duration-300 ${
        light
          ? "bg-gradient-to-b from-black/45 to-transparent text-white"
          : `bg-white/85 text-ink backdrop-blur-xl backdrop-saturate-150 ${scrolled ? "shadow-[0_1px_0_0_var(--color-line),0_12px_32px_-20px_rgb(12_31_22_/_0.28)]" : "shadow-[0_1px_0_0_var(--color-line)]"}`
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-[60] focus:rounded focus:bg-pine focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to main content
      </a>
      <div className="relative">
        <div className="shell flex h-[4.25rem] items-center justify-between gap-6 lg:h-[4.5rem]">
          <Brand light={light} />
          <DesktopNav pathname={pathname} light={light} />
          <div className="flex items-center gap-2 sm:gap-3">
            <SiteSearch light={light} />
            <Link
              href="/partnerships"
              className={`hidden h-10 items-center whitespace-nowrap rounded-full px-4.5 text-[0.9rem] font-semibold transition-colors duration-200 sm:inline-flex ${
                light ? "bg-white text-ink hover:bg-lime" : "bg-forest text-white hover:bg-leaf"
              }`}
            >
              Partner with us
            </Link>
            <div className="xl:hidden">
              <MobileMenu pathname={pathname} />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
