"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";

/**
 * Language menu, as in the utility bar on worldbank.org. The site is
 * written in English; choosing another language translates the page in
 * place with Google's website translator (a machine translation, said so
 * in the menu). The choice is kept in Google's own `googtrans` cookie, set
 * only when a visitor picks a language, so it follows them from page to page.
 */
export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "ha", label: "Hausa" },
  { code: "ar", label: "العربية", dir: "rtl" as const },
  { code: "pt", label: "Português" },
  { code: "es", label: "Español" },
  { code: "zh-CN", label: "中文" },
];

/** The language the visitor chose, from the googtrans cookie ("en" if none). */
export function chosenLanguage(): string {
  if (typeof document === "undefined") return "en";
  const m = document.cookie.match(/(?:^|;\s*)googtrans=\/[^/;]+\/([^;]+)/);
  const code = m ? decodeURIComponent(m[1]) : "en";
  return LANGUAGES.some((l) => l.code === code) ? code : "en";
}

function choose(code: string) {
  const host = window.location.hostname;
  const parts = host.split(".");
  const domains = ["", host, `.${host}`, parts.length > 2 ? `.${parts.slice(-2).join(".")}` : ""];
  for (const d of new Set(domains)) {
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? `; domain=${d}` : ""}`;
  }
  if (code !== "en") document.cookie = `googtrans=/en/${code}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  window.location.reload();
}

/**
 * Loads Google's translator once a language other than English has been
 * chosen. Google wraps translated words in its own elements, which React
 * does not expect, so DOM removals that would fail are made harmless first.
 */
export function Translator() {
  useEffect(() => {
    if (chosenLanguage() === "en" || document.getElementById("gt-script")) return;

    const proto = Node.prototype as Node & { __gtPatched?: boolean };
    if (!proto.__gtPatched) {
      proto.__gtPatched = true;
      const remove = proto.removeChild;
      proto.removeChild = function <T extends Node>(this: Node, child: T): T {
        if (child.parentNode !== this) return child;
        return remove.call(this, child) as T;
      };
      const insert = proto.insertBefore;
      proto.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null): T {
        if (ref && ref.parentNode !== this) return node;
        return insert.call(this, node, ref) as T;
      };
    }

    const holder = document.createElement("div");
    holder.id = "google_translate_element";
    holder.hidden = true;
    document.body.appendChild(holder);
    const w = window as unknown as {
      googleTranslateElementInit?: () => void;
      google?: { translate: { TranslateElement: new (o: object, id: string) => unknown } };
    };
    w.googleTranslateElementInit = () => {
      if (w.google) new w.google.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false }, "google_translate_element");
    };
    const s = document.createElement("script");
    s.id = "gt-script";
    s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    s.async = true;
    document.body.appendChild(s);
  }, []);
  return null;
}

export function LanguageMenu({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState("en");
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => setLang(chosenLanguage()), []);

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

  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  // In the phone menu, the device's own picker.
  if (tone === "light") {
    return (
      <label className="notranslate flex items-center gap-3 font-semibold text-ink" translate="no">
        <Globe aria-hidden="true" className="size-4 text-leaf" />
        <span className="sr-only">Language</span>
        <select
          value={lang}
          onChange={(e) => choose(e.target.value)}
          className="h-11 rounded-full border border-line bg-white px-4 text-[0.9375rem]"
        >
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code} lang={l.code}>
              {l.label}
              {l.code !== "en" ? " (machine translation)" : ""}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <div ref={box} className="notranslate relative" translate="no">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="language-list"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 font-semibold text-white/85 transition-colors hover:text-white"
      >
        <Globe aria-hidden="true" className="size-4" />
        <span lang={current.code}>{current.label}</span>
        <span className="sr-only">: change language</span>
        <ChevronDown aria-hidden="true" className={`size-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div
          id="language-list"
          className="absolute right-0 z-[70] mt-2 w-64 overflow-hidden rounded-[8px] bg-white text-ink shadow-[0_18px_40px_-16px_rgba(11,42,28,0.45)] ring-1 ring-black/[0.06]"
        >
          <ul className="py-2 text-[0.9375rem]">
            {LANGUAGES.map((l) => (
              <li key={l.code}>
                <button
                  type="button"
                  lang={l.code}
                  dir={l.dir}
                  aria-current={l.code === lang ? "true" : undefined}
                  onClick={() => (l.code === lang ? setOpen(false) : choose(l.code))}
                  className={`flex w-full items-center justify-between px-4 py-2.5 text-start hover:bg-mist ${l.code === lang ? "font-bold text-leaf" : ""}`}
                >
                  {l.label}
                  {l.code === lang && <Check aria-hidden="true" className="size-4" />}
                </button>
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
