"use client";

import { useState } from "react";
import { Loader2, Save, X } from "lucide-react";
import { TEAM_GROUPS, type TeamGroup } from "@/lib/data/leadership";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { saveTeamMember } from "@/lib/services/team";
import { slugify, type TeamMemberInput, type TeamMemberRow } from "@/lib/team/mapping";

const inputClass =
  "w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#316840] focus:border-transparent";
const labelClass = "block text-sm font-medium text-gray-700 mb-1";
const helpClass = "text-xs text-gray-500 mt-1";

const POSITIONS = [
  { value: "", label: "Top (default)" },
  { value: "center 15%", label: "Slightly lower" },
  { value: "center 30%", label: "Upper third" },
  { value: "center 45%", label: "Middle" },
  { value: "center", label: "Centre" },
];

type Draft = {
  name: string;
  slug: string;
  slugTouched: boolean;
  group_name: TeamGroup;
  role: string;
  role_at_centre: string;
  specialization: string;
  institution: string;
  image_url: string;
  image_position: string;
  email: string;
  phone: string;
  google_scholar: string;
  featured_summary: string;
  profile_summary: string;
  qualifications: string;
  research_interests: string;
  links: string;
  publications: string;
  is_published: boolean;
};

const lines = (text: string) =>
  text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);

/** "Label | https://..." per line. */
function parsePairs(text: string) {
  return lines(text).map((line) => {
    const i = line.lastIndexOf("|");
    if (i < 0) return { a: /^https?:\/\//i.test(line) ? "" : line, url: /^https?:\/\//i.test(line) ? line : "" };
    return { a: line.slice(0, i).trim(), url: line.slice(i + 1).trim() };
  });
}

function toDraft(member: TeamMemberRow | null, defaults?: Partial<TeamMemberRow>): Draft {
  const m = { ...(defaults ?? {}), ...(member ?? {}) } as Partial<TeamMemberRow>;
  return {
    name: m.name ?? "",
    slug: m.slug ?? "",
    slugTouched: !!member,
    group_name: m.group_name ?? "Scientific Team",
    role: m.role ?? "Scientific Team Member",
    role_at_centre: m.role_at_centre ?? "",
    specialization: m.specialization ?? "",
    institution: m.institution ?? "",
    image_url: m.image_url ?? "",
    image_position: m.image_position ?? "",
    email: m.email ?? "",
    phone: m.phone ?? "",
    google_scholar: m.google_scholar ?? "",
    featured_summary: m.featured_summary ?? "",
    profile_summary: (m.profile_summary ?? []).join("\n\n"),
    qualifications: (m.qualifications ?? []).join("\n"),
    research_interests: (m.research_interests ?? []).join("\n"),
    links: (m.links ?? []).map((l) => `${l.label} | ${l.url}`).join("\n"),
    publications: (m.publications ?? [])
      .map((p) => (p.url ? `${p.title} | ${p.url}` : p.title))
      .join("\n"),
    is_published: m.is_published ?? true,
  };
}

export function TeamEditor({
  member,
  defaults,
  nextOrder,
  updatedBy,
  onClose,
  onSaved,
}: {
  member: TeamMemberRow | null;
  defaults?: Partial<TeamMemberRow>;
  nextOrder: number;
  updatedBy?: string;
  onClose: () => void;
  onSaved: (text: string) => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => toDraft(member, defaults));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => {
      const next = { ...d, [key]: value };
      if (key === "name" && !d.slugTouched) next.slug = slugify(String(value));
      return next;
    });

  const handleSave = async () => {
    setError(null);
    if (!draft.name.trim()) return setError("Please enter the person's name.");
    const slug = slugify(draft.slug || draft.name);
    if (!slug) return setError("Please enter a web address (slug).");
    if (draft.email && !/^\S+@\S+\.\S+$/.test(draft.email.trim()))
      return setError("That email address does not look right.");

    const input: TeamMemberInput = {
      slug,
      name: draft.name.trim(),
      role: draft.role.trim(),
      group_name: draft.group_name,
      specialization: draft.specialization.trim(),
      institution: draft.institution.trim() || null,
      image_url: draft.image_url.trim() || null,
      image_position: draft.image_position || null,
      featured_summary: draft.featured_summary.trim() || null,
      profile_summary: paragraphs(draft.profile_summary),
      qualifications: lines(draft.qualifications),
      research_interests: lines(draft.research_interests),
      role_at_centre: draft.role_at_centre.trim() || null,
      email: draft.email.trim() || null,
      phone: draft.phone.trim() || null,
      google_scholar: draft.google_scholar.trim() || null,
      links: parsePairs(draft.links)
        .filter((p) => p.url)
        .map((p) => ({ label: p.a || "Profile", url: p.url })),
      publications: parsePairs(draft.publications)
        .filter((p) => p.a || p.url)
        .map((p) => ({ title: p.a, ...(p.url ? { url: p.url } : {}) })),
      display_order: member?.display_order ?? nextOrder,
      is_published: draft.is_published,
    };

    setSaving(true);
    const result = await saveTeamMember(input, member?.id ?? null, updatedBy);
    setSaving(false);
    if (!result.success) return setError(result.error ?? "Could not save.");
    onSaved(member ? `${input.name}'s profile was saved.` : `${input.name} was added.`);
  };

  const showFeatured = draft.group_name === "Director" || draft.group_name === "Deputy";

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="dialog" aria-modal="true" aria-label={member ? `Edit ${member.name}` : "Add team member"}>
      <div className="h-full w-full max-w-3xl overflow-y-auto bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-gray-200 bg-white px-6 py-4">
          <h3 className="text-lg font-bold text-[#2f3e2f]">
            {member ? `Edit ${member.name}` : "Add team member"}
          </h3>
          <button onClick={onClose} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-8 px-6 py-6">
          <section className="space-y-4">
            <h4 className="font-semibold text-gray-900">Basic details</h4>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass}>Full name with title *</label>
                <input className={inputClass} value={draft.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Dr. Jane A. Doe" />
              </div>
              <div>
                <label className={labelClass}>Section on the site</label>
                <select className={inputClass} value={draft.group_name} onChange={(e) => set("group_name", e.target.value as TeamGroup)}>
                  {TEAM_GROUPS.map((g) => (
                    <option key={g} value={g}>{g === "Deputy" ? "Deputy Director" : g}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Short role (shown on cards)</label>
                <input className={inputClass} value={draft.role} onChange={(e) => set("role", e.target.value)} placeholder="e.g. Scientific Team Member" />
              </div>
              <div>
                <label className={labelClass}>Role at the Centre (profile page)</label>
                <input className={inputClass} value={draft.role_at_centre} onChange={(e) => set("role_at_centre", e.target.value)} placeholder="e.g. Researcher / Thematic Head" />
              </div>
              <div>
                <label className={labelClass}>Discipline / area of expertise</label>
                <input className={inputClass} value={draft.specialization} onChange={(e) => set("specialization", e.target.value)} placeholder="e.g. Animal Production" />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Institution (optional)</label>
                <input className={inputClass} value={draft.institution} onChange={(e) => set("institution", e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Web address</label>
                <div className="flex items-center gap-2">
                  <span className="shrink-0 text-sm text-gray-500">/about/leadership/</span>
                  <input
                    className={inputClass}
                    value={draft.slug}
                    onChange={(e) => setDraft((d) => ({ ...d, slug: e.target.value, slugTouched: true }))}
                  />
                </div>
                {member && draft.slug !== member.slug && (
                  <p className="mt-1 text-xs text-amber-700">Changing this breaks links people have already shared to this profile.</p>
                )}
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h4 className="font-semibold text-gray-900">Photograph</h4>
            <ImageUploadField label="Headshot" value={draft.image_url} onChange={(url) => set("image_url", url)} help="A portrait photo works best. It is shown cropped to a 4:5 frame; without one, the person's initials are shown." />
            <div className="max-w-xs">
              <label className={labelClass}>Framing (if the face is cut off)</label>
              <select className={inputClass} value={draft.image_position} onChange={(e) => set("image_position", e.target.value)}>
                {POSITIONS.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>
            {draft.image_url && (
              <div className="relative aspect-[4/5] w-36 overflow-hidden rounded-lg bg-gray-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={draft.image_url} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: draft.image_position || "center top" }} />
              </div>
            )}
          </section>

          <section className="space-y-4">
            <h4 className="font-semibold text-gray-900">Contact and links</h4>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Email</label>
                <input className={inputClass} type="email" value={draft.email} onChange={(e) => set("email", e.target.value)} placeholder="name@unijos.edu.ng" />
              </div>
              <div>
                <label className={labelClass}>Phone (optional)</label>
                <input className={inputClass} value={draft.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+234..." />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Google Scholar profile link</label>
                <input className={inputClass} value={draft.google_scholar} onChange={(e) => set("google_scholar", e.target.value)} placeholder="https://scholar.google.com/citations?user=..." />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Other profiles</label>
                <textarea className={inputClass} rows={3} value={draft.links} onChange={(e) => set("links", e.target.value)} placeholder={"ORCID | https://orcid.org/0000-...\nResearchGate | https://www.researchgate.net/profile/..."} />
                <p className={helpClass}>One per line: name, then a | and the link.</p>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h4 className="font-semibold text-gray-900">Profile</h4>
            {showFeatured && (
              <div>
                <label className={labelClass}>Short summary (leadership section)</label>
                <textarea className={inputClass} rows={4} value={draft.featured_summary} onChange={(e) => set("featured_summary", e.target.value)} />
                <p className={helpClass}>Two or three sentences shown on the leadership page and the homepage.</p>
              </div>
            )}
            <div>
              <label className={labelClass}>Professional biography</label>
              <textarea className={inputClass} rows={10} value={draft.profile_summary} onChange={(e) => set("profile_summary", e.target.value)} />
              <p className={helpClass}>Leave an empty line between paragraphs. Written in the third person reads best on the site.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Qualifications</label>
                <textarea className={inputClass} rows={4} value={draft.qualifications} onChange={(e) => set("qualifications", e.target.value)} placeholder={"PhD Animal Nutrition\nM.Sc. Animal Science"} />
                <p className={helpClass}>One per line.</p>
              </div>
              <div>
                <label className={labelClass}>Research interests</label>
                <textarea className={inputClass} rows={4} value={draft.research_interests} onChange={(e) => set("research_interests", e.target.value)} placeholder={"Feed formulation\nRuminant nutrition"} />
                <p className={helpClass}>One per line.</p>
              </div>
            </div>
            <div>
              <label className={labelClass}>Publications associated with TCoEFS</label>
              <textarea className={inputClass} rows={5} value={draft.publications} onChange={(e) => set("publications", e.target.value)} placeholder={"Title of the paper | https://doi.org/10....\nAnother paper title"} />
              <p className={helpClass}>One per line: the title, then a | and the link (the link is optional).</p>
            </div>
          </section>

          <label className="flex items-start gap-3 rounded-lg border border-gray-200 p-4">
            <input type="checkbox" className="mt-1 h-4 w-4 accent-[#316840]" checked={draft.is_published} onChange={(e) => set("is_published", e.target.checked)} />
            <span>
              <span className="block font-medium text-gray-900">Show on the website</span>
              <span className="block text-sm text-gray-600">Untick to keep this profile as a draft that only administrators can see.</span>
            </span>
          </label>

          {error && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        </div>

        <div className="sticky bottom-0 flex gap-3 border-t border-gray-200 bg-white px-6 py-4">
          <button onClick={handleSave} disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-[#316840] px-5 py-2 text-white hover:bg-[#2d5a2d] disabled:opacity-50">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? "Saving…" : "Save profile"}
          </button>
          <button onClick={onClose} className="rounded-lg border border-gray-300 px-5 py-2 text-gray-700 hover:bg-gray-50">Cancel</button>
        </div>
      </div>
    </div>
  );
}
