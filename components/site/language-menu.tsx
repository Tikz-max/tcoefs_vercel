"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";

/**
 * Language menu, as in the utility bar on worldbank.org. The site is
 * written in English; the other languages open the same page through
 * Google Translate's website service (a machine translation, said so in
 * the menu). On a local or preview address, the live site is translated.
 */
const LANGUAGES = [
  { code: "fr", label: "Français" },
  { code: "ha", label: "Hausa" },
  { code: "ar", label: "العربية", dir: "rtl" as const },
  { code: "pt", label: "Português" },
  { code: "es", label: "Español" },
  { code: "zh-CN", label: "中文" },
];

const LIVE = "www.tcoefs-unijos.org";

function translated(code: string) {
  const { hostname, pathname, search, hash } = window.location;
  const host = hostname.endsWith("tcoefs-unijos.org") ? hostname : LIVE;
  const proxy = `${host.replace(/-/g, "--").replace(/\./g, "-")}.translate.goog`;
  const q = new URLSearchParams(search);
  q.set("_x_tr_sl", "en");
  q.set("_x_tr_tl", code);
  q.set("_x_tr_hl", code);
  return `https://${proxy}${pathname}?${q.toString()}${hash}`;
}

export function LanguageMenu({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  // In the phone menu, the device's own picker.
  if (tone === "light") {
    return (
      <label className="flex items-center gap-3 font-semibold text-ink">
        <Globe aria-hidden="true" className="size-4 text-leaf" />
        <span className="sr-only">Language</span>
        <select
          defaultValue="en"
          onChange={(e) => {
            if (e.target.value !== "en") window.location.href = translated(e.target.value);
          }}
          className="h-11 rounded-full border border-line bg-white px-4 text-[0.9375rem]"
        >
          <option value="en">English</option>
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code} lang={l.code}>
              {l.label} (machine translation)
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="language-list"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 font-semibold text-white/85 transition-colors hover:text-white"
      >
        <Globe aria-hidden="true" className="size-4" />
        English
        <ChevronDown aria-hidden="true" className={`size-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div
          id="language-list"
          className="absolute right-0 z-[70] mt-2 w-64 overflow-hidden rounded-[8px] bg-white text-ink shadow-[0_18px_40px_-16px_rgba(11,42,28,0.45)] ring-1 ring-black/[0.06]"
        >
          <ul className="py-2 text-[0.9375rem]">
            <li>
              <span className="flex items-center justify-between px-4 py-2.5 font-bold text-leaf" aria-current="true">
                English <Check aria-hidden="true" className="size-4" />
              </span>
            </li>
            {LANGUAGES.map((l) => (
              <li key={l.code}>
                <a
                  href="#"
                  lang={l.code}
                  dir={l.dir}
                  onClick={(e) => {
                    e.preventDefault();
                    window.location.href = translated(l.code);
                  }}
                  className="block px-4 py-2.5 hover:bg-mist"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="border-t border-line bg-mist px-4 py-3 text-[0.78rem] leading-snug text-stone">
            Other languages are machine translations by Google Translate. The English text is the authoritative version.
          </p>
        </div>
      )}
    </div>
  );
}
