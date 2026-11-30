// Turns a CSV download of the "TCoEFS Scientific Team Profile Submission Form"
// (Google Forms > Responses > Download) into profile updates.
// Pure functions, no browser or database access.
import type { ProfileLink, Publication, TeamGroup } from "@/lib/data/leadership";
import { slugify, type TeamMemberRow } from "@/lib/team/mapping";

/** RFC 4180 CSV parser (quoted fields, commas and newlines inside quotes). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const src = text.replace(/^﻿/, "");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
}

/** Fields a form response can fill in. */
export type FormProfile = {
  name: string;
  title: string;
  roleAtCentre: string;
  specialization: string;
  qualifications: string[];
  researchInterests: string[];
  profileSummary: string[];
  publications: Publication[];
  links: ProfileLink[];
  googleScholar: string;
  email: string;
  phone: string;
  photoLink: string;
  consent: boolean;
  submittedAt: string;
  suggestedGroup: TeamGroup;
};

const EMPTY = /^(nil|none|n\/a|na|-|no|not available|nill)\.?$/i;
const clean = (v: string | undefined) => {
  const t = (v ?? "").replace(/[‪-‮]/g, "").trim();
  return EMPTY.test(t) ? "" : t;
};

const URL_RE = /(https?:\/\/[^\s,;]+|(?:www\.)?(?:doi\.org|dx\.doi\.org|orcid\.org|researchgate\.net|scholar\.google\.[a-z.]+|linkedin\.com|academia\.edu)[^\s,;]*)/gi;

function urls(text: string): string[] {
  const found = text.match(URL_RE) ?? [];
  const out = new Set<string>();
  for (let u of found) {
    u = u.replace(/[).,]+$/, "");
    if (!/^https?:\/\//i.test(u)) u = `https://${u}`;
    u = u.replace(/^Https:/, "https:");
    try {
      const url = new URL(u);
      // Strip tracking parameters that ResearchGate adds to shared links.
      if (url.hostname.includes("researchgate.net")) url.search = "";
      if (url.hostname.includes("scholar.google.")) url.hash = "";
      if (url.hostname.includes("linkedin.com")) url.search = "";
      out.add(url.toString());
    } catch {
      // ignore malformed links
    }
  }
  const doi = text.match(/\b10\.\d{4,9}\/[^\s,;]+/g) ?? [];
  doi.forEach((d) => {
    const already = [...out].some((u) => u.includes(d));
    if (!already) out.add(`https://doi.org/${d.replace(/[).,]+$/, "")}`);
  });
  return [...out];
}

function linkLabel(url: string): string | null {
  const host = new URL(url).hostname;
  if (host.includes("orcid.org")) return "ORCID";
  if (host.includes("researchgate.net")) return url.includes("/publication/") ? null : "ResearchGate";
  if (host.includes("linkedin.com")) return "LinkedIn";
  if (host.includes("academia.edu")) return "Academia";
  return null;
}

function titleCase(text: string) {
  if (text !== text.toUpperCase()) return text;
  return text
    .toLowerCase()
    .replace(/\b([a-z])/g, (m) => m.toUpperCase())
    .replace(/\b(And|Of|In|The|For)\b/g, (m) => m.toLowerCase())
    .replace(/^./, (m) => m.toUpperCase());
}

function cleanName(raw: string, title: string) {
  let name = raw.replace(/\s+/g, " ").trim();
  // "Idachaba, Collins Udagbene" / "ADEBAYO KUNLE, ADENIYI"
  name = name.replace(/^(Dr\.?|Prof\.?|Mr\.?|Mrs\.?|Ms\.?)\s+/i, "");
  if (name.includes(",")) {
    const [a, b] = name.split(",").map((s) => s.trim());
    name = `${a} ${b}`.trim();
  }
  name = titleCase(name);
  const t = title.trim().replace(/\.?$/, ".");
  return title.trim() ? `${t} ${name}` : name;
}

function normalisePhone(raw: string) {
  const first = raw.split(/[,/;]| or /)[0]?.replace(/[^\d+]/g, "") ?? "";
  if (!first) return "";
  if (first.startsWith("+")) return first;
  if (first.startsWith("234")) return `+${first}`;
  if (first.startsWith("0") && first.length === 11) return `+234${first.slice(1)}`;
  return first;
}

function suggestGroup(role: string): TeamGroup {
  const r = role.toLowerCase();
  if (/deputy director/.test(r)) return "Deputy";
  if (/^director\b/.test(r)) return "Director";
  if (/registrar|secretary|finance|account|audit|administ|human resource|\bhr\b|officer|clerk|driver|security|analyst|it systems|developer|engineer/.test(r) && !/research|scientific/.test(r))
    return "Administrative & Support";
  return "Scientific Team";
}

/** Finds the column for each numbered question ("1. Full Name ...", "12. Institutional Email ..."). */
function columns(header: string[]) {
  const byNumber = new Map<number, number>();
  header.forEach((h, i) => {
    const m = h.trim().match(/^(\d+)\./);
    if (m) byNumber.set(Number(m[1]), i);
  });
  const find = (n: number, re: RegExp) =>
    byNumber.get(n) ?? header.findIndex((h) => re.test(h));
  return {
    timestamp: header.findIndex((h) => /timestamp/i.test(h)),
    username: header.findIndex((h) => /^(username|email address)$/i.test(h.trim())),
    name: find(1, /full name/i),
    title: find(2, /title/i),
    role: find(3, /current role/i),
    discipline: find(4, /discipline|area of expertise/i),
    qualification: find(5, /qualification/i),
    specialization: find(6, /specialization/i),
    bio: find(7, /biography/i),
    publications: find(8, /publications/i),
    scholar: find(9, /scholar/i),
    photo: find(11, /photograph/i),
    email: find(12, /email/i),
    phone: find(13, /phone/i),
    consent: find(14, /consent/i),
  };
}

export function parseFormResponses(csv: string): FormProfile[] {
  const rows = parseCsv(csv);
  if (rows.length < 2) return [];
  const col = columns(rows[0]);
  if (col.name < 0) throw new Error("This does not look like the profile form: no “Full Name” column.");
  const get = (row: string[], i: number) => (i >= 0 ? clean(row[i]) : "");

  const profiles = rows.slice(1).map((row) => {
    const title = get(row, col.title);
    const role = get(row, col.role).replace(/\s*\/\s*/g, " / ");
    const pubText = get(row, col.publications);
    const scholarText = get(row, col.scholar);
    const allLinks = urls(`${pubText}\n${scholarText}`);
    let scholar =
      allLinks.find((u) => /scholar\.google\./.test(u) && /user=/.test(u) && !/view_citation/.test(u)) ?? "";
    // Some people pasted only their Scholar ID (e.g. "REYAbTQAAAAJ").
    const bareId = scholarText.match(/^([A-Za-z0-9_-]{12})(?:&|$)/);
    if (!scholar && bareId) scholar = `https://scholar.google.com/citations?user=${bareId[1]}`;
    const links: ProfileLink[] = [];
    const publications: Publication[] = [];
    for (const u of allLinks) {
      if (u === scholar) continue;
      if (/tcoefs-unijos\.org/.test(u)) continue;
      const label = linkLabel(u);
      if (label) {
        if (!links.some((l) => l.label === label)) links.push({ label, url: u });
      } else if (!/scholar\.google\.[a-z.]+\/(citations\?(?!.*view_citation)|scholar\?)/.test(u)) {
        publications.push({ title: "", url: u });
      }
    }
    const bio = get(row, col.bio);
    const interests = get(row, col.specialization)
      .split(/[,;\n]/)
      .map((s) => titleCase(s.trim().replace(/\.$/, "")))
      .filter(Boolean);
    return {
      name: cleanName(get(row, col.name), title),
      title,
      roleAtCentre: titleCase(role),
      specialization: titleCase(get(row, col.discipline)),
      qualifications: get(row, col.qualification)
        ? [titleCase(get(row, col.qualification))]
        : [],
      researchInterests: interests.slice(0, 8),
      profileSummary: bio
        .split(/\n\s*\n|\r?\n/)
        .map((p) => p.trim())
        .filter((p) => p.length > 0 && p !== "University of Jos"),
      publications,
      links,
      googleScholar: scholar,
      email: (get(row, col.email) || get(row, col.username)).toLowerCase(),
      phone: normalisePhone(get(row, col.phone)),
      photoLink: get(row, col.photo),
      // Early responses stored "Ye" for "Yes", so accept any answer starting with "y".
      consent: col.consent < 0 || /^\s*(y|agree|confirm|i confirm)/i.test(row[col.consent] ?? ""),
      submittedAt: get(row, col.timestamp),
      suggestedGroup: suggestGroup(role),
    } satisfies FormProfile;
  });

  // Keep only the latest submission per email address.
  const latest = new Map<string, FormProfile>();
  profiles.forEach((p) => latest.set(p.email || p.name, p));
  return [...latest.values()].filter((p) => p.name);
}

// -------------------------------------------------------------- matching

const words = (name: string) =>
  slugify(name)
    .split("-")
    .filter((w) => w.length > 2);

/** Finds the existing profile a response belongs to (email first, then name). */
export function matchMember(form: FormProfile, members: TeamMemberRow[]): TeamMemberRow | null {
  if (form.email) {
    const byEmail = members.find((m) => m.email?.toLowerCase() === form.email);
    if (byEmail) return byEmail;
  }
  const fw = new Set(words(form.name));
  let best: TeamMemberRow | null = null;
  let bestScore = 0;
  for (const m of members) {
    const mw = words(m.name);
    const shared = mw.filter((w) => fw.has(w)).length;
    const score = shared / Math.max(1, Math.min(mw.length, fw.size));
    if (shared >= 2 && score > bestScore) {
      best = m;
      bestScore = score;
    }
  }
  return bestScore >= 0.66 ? best : null;
}

export type FieldKey =
  | "name"
  | "role_at_centre"
  | "specialization"
  | "qualifications"
  | "research_interests"
  | "profile_summary"
  | "publications"
  | "links"
  | "google_scholar"
  | "email"
  | "phone";

export const FIELD_LABELS: Record<FieldKey, string> = {
  name: "Name",
  role_at_centre: "Role at the Centre",
  specialization: "Discipline",
  qualifications: "Qualifications",
  research_interests: "Research interests",
  profile_summary: "Biography",
  publications: "Publications",
  links: "Profile links",
  google_scholar: "Google Scholar",
  email: "Email",
  phone: "Phone",
};

export function formValues(form: FormProfile): Record<FieldKey, unknown> {
  return {
    name: form.name,
    role_at_centre: form.roleAtCentre,
    specialization: form.specialization,
    qualifications: form.qualifications,
    research_interests: form.researchInterests,
    profile_summary: form.profileSummary,
    publications: form.publications,
    links: form.links,
    google_scholar: form.googleScholar,
    email: form.email,
    phone: form.phone,
  };
}

const isEmpty = (v: unknown) =>
  v == null || (typeof v === "string" && v.trim() === "") || (Array.isArray(v) && v.length === 0);

const norm = (v: unknown) =>
  JSON.stringify(v ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

export type FieldChange = {
  key: FieldKey;
  current: unknown;
  proposed: unknown;
  /** True when the site has nothing for this field yet. */
  fillsGap: boolean;
};

/** Fields where the form has something different from the site. */
export function diffMember(form: FormProfile, member: TeamMemberRow): FieldChange[] {
  const proposed = formValues(form);
  const changes: FieldChange[] = [];
  (Object.keys(proposed) as FieldKey[]).forEach((key) => {
    const next = proposed[key];
    if (isEmpty(next)) return;
    const current = member[key as keyof TeamMemberRow];
    if (key === "publications" || key === "links") {
      // Only propose links the site does not have yet.
      const have = new Set(((current as { url?: string }[]) ?? []).map((x) => x.url));
      const extra = (next as { url?: string }[]).filter((x) => x.url && !have.has(x.url));
      if (extra.length === 0) return;
      changes.push({
        key,
        current,
        proposed: [...((current as unknown[]) ?? []), ...extra],
        fillsGap: isEmpty(current),
      });
      return;
    }
    if (norm(current) === norm(next)) return;
    changes.push({ key, current, proposed: next, fillsGap: isEmpty(current) });
  });
  return changes;
}
