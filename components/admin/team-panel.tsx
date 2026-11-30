"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  DatabaseZap,
  ExternalLink,
  Eye,
  EyeOff,
  FileUp,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { leadershipProfiles, TEAM_GROUPS, type TeamGroup } from "@/lib/data/leadership";
import {
  deleteTeamMember,
  getAllTeamMembers,
  importBuiltInTeam,
  saveTeamOrder,
  setTeamMemberPublished,
} from "@/lib/services/team";
import type { TeamMemberRow } from "@/lib/team/mapping";
import { TeamEditor } from "@/components/admin/team-editor";
import { TeamImport } from "@/components/admin/team-import";

const GROUP_LABEL: Record<TeamGroup, string> = {
  Director: "Director",
  Deputy: "Deputy Directors",
  "Scientific Team": "Scientific Team",
  "Administrative & Support": "Administrative & Support",
  Developer: "Developer",
};

/** What a profile is still missing, so gaps are easy to spot and chase up. */
function gaps(m: TeamMemberRow) {
  const out: string[] = [];
  if (!m.image_url) out.push("photo");
  if (!m.profile_summary?.length) out.push("biography");
  if (!m.email) out.push("email");
  if (!m.qualifications?.length) out.push("qualifications");
  if (!m.research_interests?.length) out.push("interests");
  return out;
}

export function TeamPanel({ updatedBy }: { updatedBy?: string }) {
  const [members, setMembers] = useState<TeamMemberRow[]>([]);
  const [missingTable, setMissingTable] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [editing, setEditing] = useState<TeamMemberRow | "new" | null>(null);
  const [newGroup, setNewGroup] = useState<TeamGroup>("Scientific Team");
  const [importing, setImporting] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "hidden" | "incomplete">("all");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const result = await getAllTeamMembers();
    setMembers(result.members);
    setMissingTable(result.missingTable);
    setLoadError(result.error ?? null);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const report = (ok: boolean, text: string) => {
    setMessage({ ok, text });
    window.setTimeout(() => setMessage(null), 6000);
  };

  const builtInMissing = useMemo(() => {
    const have = new Set(members.map((m) => m.slug));
    return leadershipProfiles.filter((p) => !have.has(p.slug)).length;
  }, [members]);

  const handleImportBuiltIn = async () => {
    const isFirst = members.length === 0;
    if (
      !isFirst &&
      !window.confirm(`Add the ${builtInMissing} built-in profile(s) that are not in the database yet?`)
    )
      return;
    setBusy(true);
    const result = await importBuiltInTeam(members.map((m) => m.slug), updatedBy);
    setBusy(false);
    if (!result.success) return report(false, result.error ?? "Import failed.");
    await load();
    report(true, `${result.data?.added ?? 0} profile(s) imported. The website now uses this list.`);
  };

  const ordered = useMemo(
    () =>
      TEAM_GROUPS.map((group) => ({
        group,
        list: members.filter((m) => m.group_name === group),
      })),
    [members],
  );

  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (m: TeamMemberRow) => {
    if (filter === "hidden" && m.is_published) return false;
    if (filter === "incomplete" && gaps(m).length === 0) return false;
    if (!terms.length) return true;
    const text = [m.name, m.role, m.role_at_centre, m.specialization, m.email]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return terms.every((t) => text.includes(t));
  };
  const filtering = terms.length > 0 || filter !== "all";

  const move = async (group: TeamGroup, index: number, delta: -1 | 1) => {
    const list = ordered.find((g) => g.group === group)?.list ?? [];
    const target = index + delta;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    [next[index], next[target]] = [next[target], next[index]];
    // Re-number everyone in site order so groups stay independent.
    const all = TEAM_GROUPS.flatMap((g) =>
      g === group ? next : ordered.find((o) => o.group === g)?.list ?? [],
    );
    setMembers(all.map((m, i) => ({ ...m, display_order: i + 1 })));
    const result = await saveTeamOrder(all.map((m) => m.id));
    if (!result.success) return report(false, result.error ?? "Could not save the order.");
    report(true, "Order saved.");
  };

  const togglePublished = async (m: TeamMemberRow) => {
    const result = await setTeamMemberPublished(m.id, !m.is_published, updatedBy);
    if (!result.success) return report(false, result.error ?? "Could not update.");
    await load();
    report(true, m.is_published ? `${m.name} is now hidden from the site.` : `${m.name} is now showing on the site.`);
  };

  const remove = async (m: TeamMemberRow) => {
    if (
      !window.confirm(
        `Permanently delete ${m.name}'s profile? This cannot be undone.\n\nTip: use "Hide" instead if they may return.`,
      )
    )
      return;
    const result = await deleteTeamMember(m.id);
    if (!result.success) return report(false, result.error ?? "Could not delete.");
    await load();
    report(true, `${m.name} was removed.`);
  };

  if (loading) return <p className="text-gray-600">Loading…</p>;

  if (missingTable) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-amber-900">
        <h3 className="mb-2 font-semibold">One-time setup needed</h3>
        <p className="text-sm">
          The team table has not been created yet. In Supabase open the{" "}
          <strong>SQL Editor</strong>, paste the contents of <code>supabase/team.sql</code>{" "}
          from the project, and click <strong>Run</strong>. Then reload this page and click{" "}
          <strong>Import current team</strong>. Until then the website keeps showing the
          built-in team list.
        </p>
      </div>
    );
  }

  const nextOrder = members.length + 1;
  const hiddenCount = members.filter((m) => !m.is_published).length;
  const incompleteCount = members.filter((m) => gaps(m).length > 0).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#2f3e2f]">Team and leadership</h2>
          <p className="mt-1 max-w-2xl text-sm text-gray-600">
            Add, edit, hide or remove the people shown on the{" "}
            <a href="/about/leadership" target="_blank" rel="noreferrer" className="text-[#316840] underline">
              Leadership page
            </a>
            . Changes appear on the live site within moments.
          </p>
        </div>
        {members.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setImporting(true)} className="inline-flex items-center gap-2 rounded-lg border border-[#316840] px-4 py-2 text-[#316840] hover:bg-[#316840]/5">
              <FileUp className="h-4 w-4" /> Import from Google Form
            </button>
            <button onClick={() => { setNewGroup("Scientific Team"); setEditing("new"); }} className="inline-flex items-center gap-2 rounded-lg bg-[#316840] px-4 py-2 text-white hover:bg-[#2d5a2d]">
              <Plus className="h-4 w-4" /> Add person
            </button>
          </div>
        )}
      </div>

      {message && (
        <div role="status" className={`rounded-lg px-4 py-3 text-sm ${message.ok ? "border border-green-200 bg-green-50 text-green-800" : "border border-red-200 bg-red-50 text-red-800"}`}>
          {message.text}
        </div>
      )}
      {loadError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          The team could not be loaded: {loadError}
        </div>
      )}

      {members.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h3 className="font-semibold text-gray-900">Start managing the team here</h3>
          <p className="mt-2 max-w-2xl text-sm text-gray-600">
            The website currently shows the built-in list of {leadershipProfiles.length} people.
            Import it once to edit everyone from this page. Nothing changes on the website
            until you do.
          </p>
          <button onClick={handleImportBuiltIn} disabled={busy} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#316840] px-4 py-2 text-white hover:bg-[#2d5a2d] disabled:opacity-50">
            <DatabaseZap className="h-4 w-4" /> {busy ? "Importing…" : "Import current team"}
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 sm:flex-row sm:items-center">
            <label className="relative flex-1">
              <span className="sr-only">Search the team</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, role, discipline or email" className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 focus:border-transparent focus:ring-2 focus:ring-[#316840]" />
            </label>
            <div className="flex flex-wrap gap-2 text-sm">
              {([
                ["all", `All (${members.length})`],
                ["hidden", `Hidden (${hiddenCount})`],
                ["incomplete", `Incomplete (${incompleteCount})`],
              ] as const).map(([key, label]) => (
                <button key={key} onClick={() => setFilter(key)} className={`rounded-full border px-3 py-1.5 ${filter === key ? "border-[#316840] bg-[#316840] text-white" : "border-gray-300 text-gray-700 hover:bg-gray-50"}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {builtInMissing > 0 && (
            <p className="text-sm text-gray-600">
              {builtInMissing} built-in profile(s) are not in this list.{" "}
              <button onClick={handleImportBuiltIn} disabled={busy} className="text-[#316840] underline">
                Add them
              </button>
            </p>
          )}

          {ordered.map(({ group, list }) => {
            const shown = list.filter(matches);
            if (filtering && shown.length === 0) return null;
            return (
              <section key={group} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900">
                    {GROUP_LABEL[group]} <span className="font-normal text-gray-500">({list.length})</span>
                  </h3>
                  <button onClick={() => { setNewGroup(group); setEditing("new"); }} className="inline-flex items-center gap-1 text-sm text-[#316840] hover:underline">
                    <Plus className="h-4 w-4" /> Add to {GROUP_LABEL[group]}
                  </button>
                </div>
                {shown.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-gray-300 bg-white p-4 text-sm text-gray-500">Nobody in this section yet.</p>
                ) : (
                  <ul className="divide-y divide-gray-100 overflow-hidden rounded-lg border border-gray-200 bg-white">
                    {shown.map((m) => {
                      const index = list.indexOf(m);
                      const missing = gaps(m);
                      return (
                        <li key={m.id} className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center ${m.is_published ? "" : "bg-gray-50"}`}>
                          <div className="flex min-w-0 flex-1 items-center gap-4">
                            <div className="relative h-16 w-[3.25rem] shrink-0 overflow-hidden rounded-md bg-gray-200">
                              {m.image_url ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={m.image_url} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: m.image_position || "center top" }} />
                              ) : (
                                <span className="absolute inset-0 grid place-items-center text-xs font-semibold text-gray-500">
                                  {m.name.replace(/^(Assoc\. Prof\.|Prof\.|Dr\.|Mr\.|Mrs\.|Ms\.)\s+/i, "").split(" ").slice(0, 2).map((p) => p[0]).join("")}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-gray-900">
                                {m.name}
                                {!m.is_published && <span className="ml-2 rounded bg-gray-200 px-2 py-0.5 text-xs font-normal text-gray-700">Hidden</span>}
                              </p>
                              <p className="truncate text-sm text-gray-600">{m.role_at_centre || m.role} · {m.specialization || "no discipline"}</p>
                              {missing.length > 0 && <p className="text-xs text-amber-700">Missing: {missing.join(", ")}</p>}
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            <button onClick={() => setEditing(m)} className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50">
                              <Pencil className="h-4 w-4" /> Edit
                            </button>
                            {!filtering && (
                              <>
                                <button onClick={() => move(group, index, -1)} disabled={index === 0} aria-label={`Move ${m.name} up`} className="rounded-lg border border-gray-300 px-2 py-1.5 hover:bg-gray-50 disabled:opacity-30">
                                  <ArrowUp className="h-4 w-4" />
                                </button>
                                <button onClick={() => move(group, index, 1)} disabled={index === list.length - 1} aria-label={`Move ${m.name} down`} className="rounded-lg border border-gray-300 px-2 py-1.5 hover:bg-gray-50 disabled:opacity-30">
                                  <ArrowDown className="h-4 w-4" />
                                </button>
                              </>
                            )}
                            <button onClick={() => togglePublished(m)} className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50">
                              {m.is_published ? <><EyeOff className="h-4 w-4" /> Hide</> : <><Eye className="h-4 w-4" /> Show</>}
                            </button>
                            {m.is_published && (
                              <a href={`/about/leadership/${m.slug}`} target="_blank" rel="noreferrer" aria-label={`View ${m.name} on the site`} className="rounded-lg border border-gray-300 px-2 py-1.5 hover:bg-gray-50">
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            )}
                            <button onClick={() => remove(m)} aria-label={`Delete ${m.name}`} className="rounded-lg border border-red-200 px-2 py-1.5 text-red-700 hover:bg-red-50">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </>
      )}

      {editing && (
        <TeamEditor
          key={editing === "new" ? `new-${newGroup}` : editing.id}
          member={editing === "new" ? null : editing}
          defaults={editing === "new" ? { group_name: newGroup, role: newGroup === "Scientific Team" ? "Scientific Team Member" : "" } : undefined}
          nextOrder={nextOrder}
          updatedBy={updatedBy}
          onClose={() => setEditing(null)}
          onSaved={async (text) => {
            setEditing(null);
            await load();
            report(true, text);
          }}
        />
      )}

      {importing && (
        <TeamImport members={members} updatedBy={updatedBy} onDone={load} onClose={() => setImporting(false)} />
      )}
    </div>
  );
}
