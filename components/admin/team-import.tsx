"use client";

import { useRef, useState } from "react";
import { Check, ExternalLink, FileUp, Loader2, UserPlus, X } from "lucide-react";
import {
  diffMember,
  FIELD_LABELS,
  matchMember,
  parseFormResponses,
  type FieldChange,
  type FieldKey,
  type FormProfile,
} from "@/lib/team/form-import";
import { saveTeamMember } from "@/lib/services/team";
import { slugify, type TeamMemberInput, type TeamMemberRow } from "@/lib/team/mapping";

type Item = {
  form: FormProfile;
  match: TeamMemberRow | null;
  changes: FieldChange[];
  selected: Set<FieldKey>;
  status: "pending" | "saving" | "done" | "error";
  message?: string;
};

function preview(value: unknown): string {
  if (value == null || value === "") return "—";
  if (Array.isArray(value)) {
    if (value.length === 0) return "—";
    return value
      .map((v) =>
        typeof v === "string" ? v : [v.label ?? v.title, v.url].filter(Boolean).join(" — "),
      )
      .join("\n");
  }
  return String(value);
}

function rowToInput(row: TeamMemberRow): TeamMemberInput {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, created_at, updated_at, updated_by, ...rest } = row;
  return rest;
}

export function TeamImport({
  members,
  updatedBy,
  onDone,
  onClose,
}: {
  members: TeamMemberRow[];
  updatedBy?: string;
  onDone: () => void;
  onClose: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showUnchanged, setShowUnchanged] = useState(false);

  const handleFile = async (file?: File) => {
    if (!file) return;
    setError(null);
    try {
      const responses = parseFormResponses(await file.text());
      if (responses.length === 0) return setError("No responses were found in that file.");
      setItems(
        responses.map((form) => {
          const match = matchMember(form, members);
          const changes = match ? diffMember(form, match) : [];
          return {
            form,
            match,
            changes,
            // Pre-tick only fields the site is missing; differences are left for review.
            selected: new Set(changes.filter((c) => c.fillsGap).map((c) => c.key)),
            status: "pending",
          };
        }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "That file could not be read.");
    }
  };

  const update = (index: number, patch: Partial<Item>) =>
    setItems((list) => list && list.map((it, i) => (i === index ? { ...it, ...patch } : it)));

  const toggle = (index: number, key: FieldKey) => {
    if (!items) return;
    const next = new Set(items[index].selected);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    update(index, { selected: next });
  };

  const applyUpdate = async (index: number) => {
    const item = items?.[index];
    if (!item?.match || item.selected.size === 0) return;
    update(index, { status: "saving" });
    const input = rowToInput(item.match);
    item.changes
      .filter((c) => item.selected.has(c.key))
      .forEach((c) => {
        (input as Record<string, unknown>)[c.key] = c.proposed;
      });
    const result = await saveTeamMember(input, item.match.id, updatedBy);
    update(index, {
      status: result.success ? "done" : "error",
      message: result.success ? "Profile updated." : result.error,
    });
    if (result.success) onDone();
  };

  const addNew = async (index: number) => {
    const item = items?.[index];
    if (!item) return;
    const f = item.form;
    update(index, { status: "saving" });
    let slug = slugify(f.name);
    if (members.some((m) => m.slug === slug)) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
    const input: TeamMemberInput = {
      slug,
      name: f.name,
      role: f.suggestedGroup === "Scientific Team" ? "Scientific Team Member" : f.roleAtCentre,
      group_name: f.suggestedGroup,
      specialization: f.specialization,
      institution: null,
      image_url: null,
      image_position: null,
      featured_summary: null,
      profile_summary: f.profileSummary,
      qualifications: f.qualifications,
      research_interests: f.researchInterests,
      role_at_centre: f.roleAtCentre || null,
      email: f.email || null,
      phone: f.phone || null,
      google_scholar: f.googleScholar || null,
      links: f.links,
      publications: f.publications,
      display_order: members.length + index + 1,
      // New people start hidden so a photo can be added and the text reviewed first.
      is_published: false,
    };
    const result = await saveTeamMember(input, null, updatedBy);
    update(index, {
      status: result.success ? "done" : "error",
      message: result.success
        ? "Added as a hidden draft. Add their photo, review, then show it on the site."
        : result.error,
    });
    if (result.success) onDone();
  };

  const visible = (items ?? [])
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => showUnchanged || !item.match || item.changes.length > 0);
  const unchangedCount = (items ?? []).filter((i) => i.match && i.changes.length === 0).length;
  const newCount = (items ?? []).filter((i) => !i.match).length;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="dialog" aria-modal="true" aria-label="Import from Google Form">
      <div className="h-full w-full max-w-4xl overflow-y-auto bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-gray-200 bg-white px-6 py-4">
          <h3 className="text-lg font-bold text-[#2f3e2f]">Import from the profile form</h3>
          <button onClick={onClose} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 px-6 py-6">
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-5 text-sm text-gray-700">
            <p className="font-medium text-gray-900">How it works</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>In Google Forms open <strong>Responses</strong>, click the three dots and choose <strong>Download responses (.csv)</strong>. Unzip it if needed.</li>
              <li>Choose the .csv file below. Each response is matched to an existing profile by email address, or by name.</li>
              <li>For existing people, tick the fields you want to take from the form, then click <strong>Apply</strong>. Fields the site is missing are ticked for you.</li>
              <li>New people are added as hidden drafts. Download their photo from the form&apos;s link, upload it on their profile, then show it on the site.</li>
            </ol>
          </div>

          <div>
            <button onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-2 rounded-lg bg-[#316840] px-4 py-2 text-white hover:bg-[#2d5a2d]">
              <FileUp className="h-4 w-4" /> {items ? "Choose another file" : "Choose .csv file"}
            </button>
            <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ""; }} />
            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          </div>

          {items && (
            <>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-700">
                <span><strong>{items.length}</strong> responses</span>
                <span><strong>{newCount}</strong> not on the site yet</span>
                <span><strong>{items.length - newCount - unchangedCount}</strong> with new information</span>
                <span><strong>{unchangedCount}</strong> already up to date</span>
                {unchangedCount > 0 && (
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" className="accent-[#316840]" checked={showUnchanged} onChange={(e) => setShowUnchanged(e.target.checked)} />
                    Show up-to-date people
                  </label>
                )}
              </div>

              <ul className="space-y-4">
                {visible.map(({ item, index }) => (
                  <li key={index} className="rounded-lg border border-gray-200 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-gray-900">{item.form.name}</p>
                        <p className="text-sm text-gray-600">
                          {item.form.roleAtCentre || "—"} · {item.form.email || "no email"}
                          {item.form.submittedAt && ` · submitted ${item.form.submittedAt}`}
                        </p>
                        {!item.form.consent && (
                          <p className="mt-1 text-sm text-amber-700">Consent to publish was not confirmed in this response.</p>
                        )}
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${item.match ? (item.changes.length ? "bg-blue-50 text-blue-800" : "bg-green-50 text-green-800") : "bg-amber-50 text-amber-800"}`}>
                        {item.match ? (item.changes.length ? `Matches ${item.match.name}` : "Up to date") : "New person"}
                      </span>
                    </div>

                    {item.form.photoLink && (
                      <a href={item.form.photoLink.split(/[\s,]+/)[0]} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-[#316840] hover:underline">
                        Photo submitted with the form <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}

                    {item.match && item.changes.length > 0 && (
                      <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[40rem] text-left text-sm">
                          <thead>
                            <tr className="border-b border-gray-200 text-gray-500">
                              <th className="w-10 py-2"></th>
                              <th className="w-36 py-2 font-medium">Field</th>
                              <th className="py-2 font-medium">On the site now</th>
                              <th className="py-2 font-medium">From the form</th>
                            </tr>
                          </thead>
                          <tbody>
                            {item.changes.map((c) => (
                              <tr key={c.key} className="border-b border-gray-100 align-top">
                                <td className="py-2">
                                  <input type="checkbox" aria-label={`Use ${FIELD_LABELS[c.key]} from the form`} className="h-4 w-4 accent-[#316840]" checked={item.selected.has(c.key)} disabled={item.status === "done"} onChange={() => toggle(index, c.key)} />
                                </td>
                                <td className="py-2 font-medium text-gray-800">
                                  {FIELD_LABELS[c.key]}
                                  {c.fillsGap && <span className="ml-1 block text-xs font-normal text-green-700">missing on site</span>}
                                </td>
                                <td className="max-w-xs whitespace-pre-line py-2 pr-4 text-gray-500"><div className="line-clamp-6">{preview(c.current)}</div></td>
                                <td className="max-w-xs whitespace-pre-line py-2 text-gray-900"><div className="line-clamp-6">{preview(c.proposed)}</div></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      {item.match && item.changes.length > 0 && item.status !== "done" && (
                        <button onClick={() => applyUpdate(index)} disabled={item.selected.size === 0 || item.status === "saving"} className="inline-flex items-center gap-2 rounded-lg bg-[#316840] px-4 py-2 text-sm text-white hover:bg-[#2d5a2d] disabled:opacity-40">
                          {item.status === "saving" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                          Apply {item.selected.size} {item.selected.size === 1 ? "field" : "fields"}
                        </button>
                      )}
                      {!item.match && item.status !== "done" && (
                        <button onClick={() => addNew(index)} disabled={item.status === "saving"} className="inline-flex items-center gap-2 rounded-lg bg-[#316840] px-4 py-2 text-sm text-white hover:bg-[#2d5a2d] disabled:opacity-40">
                          {item.status === "saving" ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                          Add as {item.form.suggestedGroup} (hidden draft)
                        </button>
                      )}
                      {item.message && (
                        <p className={`text-sm ${item.status === "error" ? "text-red-600" : "text-green-700"}`}>{item.message}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
