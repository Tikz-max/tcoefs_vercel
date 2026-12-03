import type { CentreEvent } from "@/lib/content/events";

// Calendar helpers: Google / Outlook links and iCalendar (.ics) files.
// Event times are written like "2:00 pm WAT" or "2:00 pm to 3:00 pm WAT".
// WAT (Nigeria) is UTC+1 all year. Without a time an event is all-day; with
// only a month known it cannot be added to a calendar.

export const SITE = "https://www.tcoefs-unijos.org";

export type EventTimes =
  | { allDay: true; start: string; end: string } // YYYYMMDD, end exclusive
  | { allDay: false; start: Date; end: Date };

function clock(s: string) {
  const m = s.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  const ap = m[3]?.toLowerCase();
  if (ap === "pm" && h < 12) h += 12;
  if (ap === "am" && h === 12) h = 0;
  return { h, min };
}

const compact = (d: string) => d.replace(/-/g, "");
function nextDay(d: string) {
  const x = new Date(`${d}T00:00:00Z`);
  x.setUTCDate(x.getUTCDate() + 1);
  return x.toISOString().slice(0, 10);
}

export function eventTimes(e: Pick<CentreEvent, "start" | "end" | "time">): EventTimes | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.start)) return null;
  const parts = (e.time ?? "").split(/\s+(?:to|-|–)\s+/i);
  const a = e.time ? clock(parts[0]) : null;
  if (!a) return { allDay: true, start: compact(e.start), end: compact(nextDay(e.end ?? e.start)) };
  // A time in WAT (UTC+1).
  const at = (day: string, t: { h: number; min: number }) => new Date(Date.parse(`${day}T00:00:00Z`) + ((t.h - 1) * 60 + t.min) * 60000);
  const start = at(e.start, a);
  const b = parts[1] ? clock(parts[1]) : null;
  let end = b ? at(e.end ?? e.start, b) : new Date(start.getTime() + 60 * 60000);
  if (end <= start) end = new Date(start.getTime() + 60 * 60000);
  return { allDay: false, start, end };
}

const utc = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

function description(e: CentreEvent) {
  const url = `${SITE}/events/${e.slug}`;
  return [e.summary, e.registerUrl ? `Register: ${e.registerUrl}` : null, `Details: ${url}`].filter(Boolean).join("\n\n");
}
function location(e: CentreEvent) {
  return /zoom|online|virtual/i.test(e.place) && e.registerUrl ? `${e.place} ${e.registerUrl}` : e.place;
}

export function googleCalendarUrl(e: CentreEvent) {
  const t = eventTimes(e);
  if (!t) return null;
  const dates = t.allDay ? `${t.start}/${t.end}` : `${utc(t.start)}/${utc(t.end)}`;
  const q = new URLSearchParams({ action: "TEMPLATE", text: e.title, dates, details: description(e), location: location(e) });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function outlookCalendarUrl(e: CentreEvent) {
  const t = eventTimes(e);
  if (!t) return null;
  const iso = (s: string) => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  const q = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: e.title,
    body: description(e),
    location: location(e),
    startdt: t.allDay ? iso(t.start) : t.start.toISOString(),
    enddt: t.allDay ? iso(t.end) : t.end.toISOString(),
    ...(t.allDay ? { allday: "true" } : {}),
  });
  return `https://outlook.live.com/calendar/0/action/compose?${q}`;
}

// iCalendar text: escape and fold lines at 75 octets.
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
function fold(line: string) {
  const out: string[] = [];
  let cur = "";
  for (const ch of line) {
    if (new TextEncoder().encode(cur + ch).length > (out.length ? 74 : 75)) {
      out.push(cur);
      cur = ch;
    } else cur += ch;
  }
  out.push(cur);
  return out.join("\r\n ");
}

function vevent(e: CentreEvent, stamp: string) {
  const t = eventTimes(e);
  if (!t) return [];
  return [
    "BEGIN:VEVENT",
    `UID:${e.slug}@tcoefs-unijos.org`,
    `DTSTAMP:${stamp}`,
    ...(t.allDay ? [`DTSTART;VALUE=DATE:${t.start}`, `DTEND;VALUE=DATE:${t.end}`] : [`DTSTART:${utc(t.start)}`, `DTEND:${utc(t.end)}`]),
    `SUMMARY:${esc(e.title)}`,
    `DESCRIPTION:${esc(description(e))}`,
    `LOCATION:${esc(location(e))}`,
    `URL:${SITE}/events/${e.slug}`,
    "ORGANIZER;CN=TETFund Centre of Excellence in Food Security:mailto:tcoefs@unijos.edu.ng",
    ...(t.allDay ? [] : ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(e.title)}`, "TRIGGER:-PT1H", "END:VALARM"]),
    "END:VEVENT",
  ];
}

export function toICS(events: CentreEvent[], name = "TCoEFS events") {
  const stamp = utc(new Date());
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//TCoEFS University of Jos//Events//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${esc(name)}`,
    "X-WR-TIMEZONE:Africa/Lagos",
    "REFRESH-INTERVAL;VALUE=DURATION:PT12H",
    "X-PUBLISHED-TTL:PT12H",
    ...events.flatMap((e) => vevent(e, stamp)),
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}
