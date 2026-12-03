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

/**
 * Desktop: the top-level items sit in a frosted capsule with a highlight that
 * follows the pointer. A compact panel opens under the item, and slides
 * across as the pointer moves between menus.
 */
function DesktopNav({ pathname, light = false }: { pathname: string; light?: boolean }) {
  const [open, setOpen] = useState<string | null>(null);
  const [hover, setHover] = useState<{ left: number; width: number } | null>(null);
  const [panelLeft, setPanelLeft] = useState(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const items = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    setOpen(null);
  }, [pathname]);

  // Close when clicking anywhere else.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const current = navItems.find((i) => i.label === open && i.children);
  const widthOf = (i?: NavItem) => (i?.feature || (i?.children?.length ?? 0) > 4 ? 600 : 380);
  const wide = Boolean(current?.feature);
  const twoCol = !wide && (current?.children?.length ?? 0) > 4;
  const PANEL = widthOf(current);

  const place = (label: string) => {
    const el = items.current[label];
    const nav = navRef.current;
    if (!el || !nav) return;
    const host = (rootRef.current?.offsetParent as HTMLElement | null) ?? document.body;
    const r = el.getBoundingClientRect();
    const n = nav.getBoundingClientRect();
    const h = host.getBoundingClientRect();
    setHover({ left: r.left - n.left, width: r.width });
    const item = navItems.find((i) => i.label === label);
    const w = widthOf(item);
    const centre = r.left - h.left + r.width / 2;
    setPanelLeft(Math.max(16, Math.min(centre - w / 2, h.width - w - 16)));
  };

  const show = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    place(label);
    setOpen(navItems.find((i) => i.label === label)?.children ? label : null);
  };
  const hide = () => {
    closeTimer.current = setTimeout(() => {
      setOpen(null);
      setHover(null);
    }, 160);
  };

  return (
    <div ref={rootRef} className="hidden xl:block" onMouseLeave={hide} onKeyDown={(e) => e.key === "Escape" && setOpen(null)}>
      <nav
        ref={navRef}
        aria-label="Primary"
        className={`relative flex items-center gap-0.5 rounded-full p-1 ring-1 backdrop-blur-xl transition-colors duration-300 ${
          light ? "bg-white/10 ring-white/15" : "bg-white/60 ring-black/[0.06] shadow-[0_1px_2px_rgb(12_31_22_/_0.04)]"
        }`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-1 rounded-full transition-[left,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            light ? "bg-white/15" : "bg-white shadow-[0_1px_3px_rgb(12_31_22_/_0.12)] ring-1 ring-black/[0.04]"
          }`}
          style={{ left: hover?.left ?? 0, width: hover?.width ?? 0, opacity: hover ? 1 : 0 }}
        />
        {navItems.map((item) => {
          const active = isActive(item, pathname);
          const on = open === item.label;
          const cls = `relative z-10 flex h-9 items-center gap-1 whitespace-nowrap rounded-full px-3.5 text-[0.9rem] font-medium transition-colors duration-200 ${
            light ? (on || active ? "text-white" : "text-white/80 hover:text-white") : active ? "text-pine" : on ? "text-ink" : "text-ink/75 hover:text-ink"
          }`;
          const dot = active && (
            <span aria-hidden="true" className={`absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full ${light ? "bg-lime" : "bg-pine"}`} />
          );
          if (!item.children) {
            return (
              <Link
                key={item.label}
                ref={(el) => {
                  items.current[item.label] = el;
                }}
                href={item.href!}
                className={cls}
                onMouseEnter={() => show(item.label)}
                onFocus={() => place(item.label)}
              >
                {item.label}
                {dot}
              </Link>
            );
          }
          return (
            <button
              key={item.label}
              ref={(el) => {
                items.current[item.label] = el;
              }}
              type="button"
              aria-expanded={on}
              aria-controls="nav-panel"
              onMouseEnter={() => show(item.label)}
              onClick={() => (on ? setOpen(null) : show(item.label))}
              className={cls}
            >
              {item.label}
              <ChevronDown className={`size-3.5 opacity-60 transition-transform duration-300 ${on ? "rotate-180" : ""}`} />
              {dot}
            </button>
          );
        })}
      </nav>

      {current && (
        <div
          id="nav-panel"
          onMouseEnter={() => show(current.label)}
          className="absolute top-[calc(100%-0.25rem)] z-50 pt-2 transition-[left] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ left: panelLeft, width: PANEL }}
        >
          <div className="overflow-hidden rounded-[22px] bg-white text-ink shadow-[0_24px_60px_-20px_rgb(12_31_22_/_0.35),0_2px_6px_rgb(12_31_22_/_0.06)] ring-1 ring-black/[0.06] backdrop-blur-2xl backdrop-saturate-150 animate-in fade-in zoom-in-[0.98] slide-in-from-top-1 duration-200">
            <div key={current.label} className={`grid gap-2 p-2 animate-in fade-in duration-300 ${wide ? "grid-cols-[1fr_13.5rem]" : ""}`}>
              <ul className={`grid content-start gap-0.5 ${twoCol ? "grid-cols-2" : ""}`}>
                {current.children!.map((child) => {
                  const here = !child.external && (pathname === child.href || pathname.startsWith(child.href + "/"));
                  const inner = (
                    <>
                      <span className={`flex items-center gap-1 text-[0.95rem] font-semibold ${here ? "text-pine" : "text-ink group-hover:text-pine"}`}>
                        {child.label}
                        {child.external && <ArrowUpRight className="size-3.5" />}
                      </span>
                      {child.description && <span className="mt-0.5 block text-[0.84rem] leading-snug text-stone">{child.description}</span>}
                    </>
                  );
                  const cls = `group block rounded-2xl px-4 py-3 transition-colors duration-150 hover:bg-mist ${here ? "bg-mist/70" : ""}`;
                  return (
                    <li key={child.label}>
                      {child.external ? (
                        <a href={child.href} target="_blank" rel="noopener noreferrer" className={cls}>
                          {inner}
                        </a>
                      ) : (
                        <Link href={child.href} className={cls}>
                          {inner}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
              {current.feature && (
                <Link href={current.feature.href} className="group relative block overflow-hidden rounded-2xl bg-mist">
                  <span className="relative block h-full min-h-[13rem]">
                    <Image src={current.feature.image} alt={current.feature.alt} fill sizes="220px" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                    <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-forest/85 via-forest/20 to-transparent" />
                    <span className="absolute inset-x-0 bottom-0 p-4 text-[0.88rem] font-semibold leading-snug text-white">{current.feature.title}</span>
                  </span>
                </Link>
              )}
            </div>
            {current.href && (
              <div className="flex items-center justify-between gap-4 border-t border-line/70 bg-mist/50 px-6 py-3 text-[0.85rem]">
                <span className="line-clamp-1 text-stone">{current.intro}</span>
                <Link href={current.href} className="inline-flex shrink-0 items-center gap-1 font-semibold text-pine hover:text-leaf">
                  {current.label} overview <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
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
