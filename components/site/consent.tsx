"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Cookie, X } from "lucide-react";

/**
 * Cookie consent, after the banner and preference centre on worldbank.org.
 *
 * Categories:
 * - Necessary: always on (the visitor's own choice is kept in this browser).
 * - Statistics: Vercel Web Analytics and Speed Insights. They set no cookies
 *   and record no personal data, so they run unless the visitor turns them off.
 * - Third-party media: the Facebook timeline and the Google map, which set
 *   their own cookies. They load only once the visitor allows them. YouTube
 *   films already load only when the visitor presses play, from
 *   youtube-nocookie.com.
 */

export type Consent = { statistics: boolean; media: boolean; at: string };

const KEY = "tcoefs-consent-v1";
const OPEN = "tcoefs:cookie-settings";
const listeners = new Set<() => void>();
let cache: Consent | null | undefined;

function read(): Consent | null {
  if (cache !== undefined) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as Consent) : null;
  } catch {
    cache = null;
  }
  return cache;
}

function write(c: Omit<Consent, "at">) {
  cache = { ...c, at: new Date().toISOString() };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* private mode: the choice lasts for this visit */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** The visitor's choice: undefined while rendering on the server, null before they choose. */
export function useConsent() {
  return useSyncExternalStore(subscribe, read, () => undefined);
}

/** Opens the preference centre from anywhere (footer link, gated embeds). */
export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN));
}

export function CookieSettingsButton({ className = "" }: { className?: string }) {
  return (
    <button type="button" onClick={openCookieSettings} className={className}>
      Cookie settings
    </button>
  );
}

const btn = "inline-flex h-11 items-center justify-center rounded-full px-4 text-[0.9375rem] sm:px-6 font-bold transition-colors active:scale-[.985]";

function Toggle({ checked, onChange, disabled, label }: { checked: boolean; onChange?: (v: boolean) => void; disabled?: boolean; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${checked ? "bg-leaf" : "bg-[#b9c4be]"}`}
    >
      <span className={`absolute left-0 top-1 size-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-6" : "translate-x-1"}`} />
    </button>
  );
}

/** Banner, preference centre, floating button, and the statistics scripts. */
export function CookieConsent() {
  const consent = useConsent();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [statistics, setStatistics] = useState(true);
  const [media, setMedia] = useState(false);

  useEffect(() => {
    const show = () => {
      const c = read();
      setStatistics(c?.statistics ?? true);
      setMedia(c?.media ?? false);
      setOpen(true);
    };
    window.addEventListener(OPEN, show);
    return () => window.removeEventListener(OPEN, show);
  }, []);

  const admin = pathname.startsWith("/admin") || pathname === "/login";
  const decided = !!consent;

  return (
    <>
      {/* Statistics are cookie-free; they stop if the visitor turns them off. */}
      {consent !== undefined && consent?.statistics !== false && (
        <>
          <Analytics />
          <SpeedInsights />
        </>
      )}

      {consent === null && !admin && !open && (
        <section
          aria-label="Cookie choices"
          className="fixed inset-x-0 bottom-0 z-[80] border-t border-line bg-white text-ink shadow-[0_-12px_32px_-18px_rgba(11,42,28,0.35)]"
        >
          <div className="shell flex flex-col gap-3 py-3.5 sm:gap-5 sm:py-5 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
            <div className="max-w-3xl">
              <p className="hidden text-[1rem] font-bold text-forest sm:block">This site uses cookies</p>
              {/* Phones get one short line so the notice does not cover the page. */}
              <p className="text-[0.875rem] leading-snug text-stone sm:hidden">
                We use cookies for statistics and for Facebook and Google content, only if you allow them.{" "}
                <Link href="/cookies" className="font-semibold text-leaf underline underline-offset-4">
                  Details
                </Link>
              </p>
              <p className="mt-1 hidden text-[0.9375rem] leading-relaxed text-stone sm:block">
                We use what the site needs to work, cookie-free statistics to see which pages help people, and, if you allow them, posts and maps from
                Facebook and Google, which set their own cookies.{" "}
                <Link href="/cookies" className="font-semibold text-leaf underline underline-offset-4">
                  Read our cookie notice
                </Link>
                .
              </p>
            </div>
            <div className="grid shrink-0 grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap sm:gap-3">
              <button type="button" onClick={() => write({ statistics: true, media: true })} className={`${btn} bg-leaf text-white hover:bg-forest`}>
                Accept all
              </button>
              <button type="button" onClick={() => write({ statistics: false, media: false })} className={`${btn} border-2 border-leaf text-leaf hover:bg-leaf hover:text-white`}>
                Necessary only
              </button>
              <button type="button" onClick={openCookieSettings} className="col-span-2 justify-self-center px-2 text-[0.875rem] font-bold text-leaf underline underline-offset-4 sm:col-span-1 sm:text-[0.9375rem]">
                Manage preferences
              </button>
            </div>
          </div>
        </section>
      )}

      {decided && !admin && (
        <button
          type="button"
          onClick={openCookieSettings}
          aria-label="Cookie settings"
          title="Cookie settings"
          className="fixed bottom-6 left-6 z-[60] hidden size-11 place-items-center rounded-full bg-white text-leaf shadow-[0_6px_20px_-6px_rgba(11,42,28,0.45)] ring-1 ring-black/[0.06] transition-transform hover:scale-105 sm:grid"
        >
          <Cookie aria-hidden="true" className="size-5" />
        </button>
      )}

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[100] bg-[#06170e]/55" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-[101] max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[8px] bg-white p-6 text-ink shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <Dialog.Title className="text-[1.375rem] font-bold text-forest">Cookie preferences</Dialog.Title>
              <Dialog.Close aria-label="Close" className="-m-2 grid size-10 place-items-center rounded-full text-stone hover:bg-mist">
                <X className="size-5" />
              </Dialog.Close>
            </div>
            <Dialog.Description className="mt-2 text-[0.9375rem] leading-relaxed text-stone">
              Choose what this site may use in your browser. You can change this at any time from the cookie button or the footer.
            </Dialog.Description>

            <ul className="mt-6 divide-y divide-line border-y border-line">
              <li className="flex items-start justify-between gap-6 py-5">
                <div>
                  <p className="font-bold">Strictly necessary</p>
                  <p className="mt-1 text-[0.9rem] leading-relaxed text-stone">Keeps the site working and remembers this choice. Always on.</p>
                </div>
                <Toggle checked disabled label="Strictly necessary, always on" />
              </li>
              <li className="flex items-start justify-between gap-6 py-5">
                <div>
                  <p className="font-bold">Statistics</p>
                  <p className="mt-1 text-[0.9rem] leading-relaxed text-stone">
                    Counts page visits and page speed with Vercel Web Analytics. No cookies, and nothing that identifies you.
                  </p>
                </div>
                <Toggle checked={statistics} onChange={setStatistics} label="Statistics" />
              </li>
              <li className="flex items-start justify-between gap-6 py-5">
                <div>
                  <p className="font-bold">Third-party media</p>
                  <p className="mt-1 text-[0.9rem] leading-relaxed text-stone">
                    Shows our Facebook posts and the Google map of the campus. Facebook and Google set their own cookies.
                  </p>
                </div>
                <Toggle checked={media} onChange={setMedia} label="Third-party media" />
              </li>
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  write({ statistics, media });
                  setOpen(false);
                }}
                className={`${btn} bg-leaf text-white hover:bg-forest`}
              >
                Save my choices
              </button>
              <button
                type="button"
                onClick={() => {
                  write({ statistics: true, media: true });
                  setOpen(false);
                }}
                className={`${btn} border-2 border-leaf text-leaf hover:bg-leaf hover:text-white`}
              >
                Accept all
              </button>
              <Link href="/cookies" onClick={() => setOpen(false)} className="px-2 text-[0.9375rem] font-bold text-leaf underline underline-offset-4">
                Cookie notice
              </Link>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

/**
 * Shows an embed from Facebook or Google only once the visitor allows
 * third-party media; until then, a panel with a button to allow it and a
 * direct link.
 */
export function MediaGate({
  service,
  link,
  linkLabel,
  className = "",
  children,
}: {
  service: string;
  link: string;
  linkLabel: string;
  className?: string;
  children: ReactNode;
}) {
  const consent = useConsent();
  if (consent?.media) return <>{children}</>;
  return (
    <div className={`grid place-items-center bg-mist p-8 text-center ${className}`}>
      <div className="max-w-sm">
        <p className="font-bold text-forest">{service} content is hidden</p>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-stone">
          {service} sets its own cookies. Allow third-party media to see it here, or open it on {service}.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => write({ statistics: read()?.statistics ?? true, media: true })}
            className={`${btn} bg-leaf text-white hover:bg-forest`}
          >
            Allow and show
          </button>
          <a href={link} target="_blank" rel="noopener noreferrer" className={`${btn} border-2 border-leaf text-leaf hover:bg-leaf hover:text-white`}>
            {linkLabel}
          </a>
        </div>
      </div>
    </div>
  );
}
