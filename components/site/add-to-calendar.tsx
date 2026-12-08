"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, CalendarPlus, ChevronDown, Check, Copy } from "lucide-react";

type Links = { google: string; outlook: string; ics: string };

/** "Add to calendar" menu: Google, Outlook, Apple / other (.ics). */
export function AddToCalendar({ links, tone = "light", compact = false }: { links: Links; tone?: "light" | "dark"; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (ev: MouseEvent | KeyboardEvent) => {
      if (ev instanceof KeyboardEvent ? ev.key === "Escape" : !ref.current?.contains(ev.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  const btn =
    tone === "dark"
      ? "border-white/30 text-white hover:border-white"
      : "border-ink/20 bg-white text-ink hover:border-ink";
  const item = "flex items-center gap-3 rounded-[2px] px-3 py-2.5 text-[0.95rem] text-ink hover:bg-mist";
  return (
    <div ref={ref} className="relative inline-block">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu" className={`inline-flex items-center gap-2 rounded-[3px] border font-semibold transition-colors ${compact ? "h-11 px-5" : "h-12 px-6"} ${btn}`}>
        <CalendarPlus className="size-4" /> Add to calendar <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div role="menu" className="absolute left-0 z-30 mt-2 w-64 rounded-[2px] border border-black/[0.06] bg-white p-1.5 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.35)]">
          <a role="menuitem" className={item} href={links.google} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
            <span className="grid size-7 place-items-center rounded-lg bg-[#e8f0fe] text-[0.8rem] font-bold text-[#1a73e8]">G</span> Google Calendar
          </a>
          <a role="menuitem" className={item} href={links.outlook} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
            <span className="grid size-7 place-items-center rounded-lg bg-[#e5f1fb] text-[0.8rem] font-bold text-[#0f6cbd]">O</span> Outlook
          </a>
          <a role="menuitem" className={item} href={links.ics} download onClick={() => setOpen(false)}>
            <span className="grid size-7 place-items-center rounded-lg bg-mist text-ink"><CalendarDays className="size-4" /></span> Apple Calendar or other (.ics)
          </a>
        </div>
      )}
    </div>
  );
}

/** Countdown and the start time in the visitor's own time zone. */
export function EventWhen({ startIso, allDay }: { startIso: string; allDay: boolean }) {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    const start = new Date(startIso);
    const update = () => {
      const ms = start.getTime() - Date.now();
      const parts: string[] = [];
      if (ms > 0) {
        const d = Math.floor(ms / 86400000);
        const h = Math.floor((ms % 86400000) / 3600000);
        const m = Math.floor((ms % 3600000) / 60000);
        parts.push(d >= 1 ? `Starts in ${d} day${d > 1 ? "s" : ""}${d < 3 && h ? `, ${h} hour${h > 1 ? "s" : ""}` : ""}` : h >= 1 ? `Starts in ${h} hour${h > 1 ? "s" : ""}, ${m} min` : `Starts in ${m} min`);
      } else if (!allDay && ms > -3 * 3600000) parts.push("Happening now");
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const lagos = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", hour: "numeric", minute: "2-digit" }).format(start);
      const local = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", weekday: "short", day: "numeric", month: "short", timeZoneName: "short" }).format(start);
      const localClock = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit" }).format(start);
      if (!allDay && tz !== "Africa/Lagos" && localClock !== lagos) parts.push(`${local} where you are`);
      setText(parts.join(" · ") || null);
    };
    update();
    const id = setInterval(update, 60000);
    return () => clearInterval(id);
  }, [startIso, allDay]);
  if (!text) return null;
  return <p className="mt-4 text-[0.95rem] font-medium text-lime">{text}</p>;
}

/** Subscribe to every Centre event in a calendar app. */
export function SubscribeCalendar() {
  const [copied, setCopied] = useState(false);
  const feed = "https://www.tcoefs-unijos.org/events/calendar.ics";
  const webcal = feed.replace(/^https/, "webcal");
  const google = `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`;
  const pill = "inline-flex h-11 items-center gap-2 rounded-[3px] border border-ink/15 bg-white px-4 text-[0.9rem] font-semibold text-ink transition-colors hover:border-ink";
  return (
    <div className="flex flex-wrap gap-2">
      <a className={pill} href={google} target="_blank" rel="noopener noreferrer">Google Calendar</a>
      <a className={pill} href={webcal}>Apple or Outlook</a>
      <button
        type="button"
        className={pill}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(feed);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          } catch {
            window.prompt("Copy this calendar address", feed);
          }
        }}
      >
        {copied ? <Check className="size-4 text-pine" /> : <Copy className="size-4" />} {copied ? "Copied" : "Copy feed address"}
      </button>
    </div>
  );
}
