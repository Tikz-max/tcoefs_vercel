"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, Loader2, Pencil, Plus, Search, Trash2, Wand2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { refreshPublicSite } from "@/lib/services/content";
import { leadershipProfiles } from "@/lib/data/leadership";
import {
  cleanDoi,
  emptyPublication,
  lookupDoi,
  PUBLICATION_TYPES,
  type PublicationInput,
  type PublicationRecord,
} from "@/lib/publications/shared";

const db = createClient();
const input = "w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#316840] focus:border-transparent";
const label = "block text-sm font-medium text-gray-700 mb-1";
const lines = (t: string) => t.split("\n").map((s) => s.trim()).filter(Boolean);

function Editor({ record, onClose, onSaved, updatedBy }: { record: PublicationRecord | null; onClose: () => void; onSaved: (m: string) => void; updatedBy?: string }) {
  const [p, setP] = useState<PublicationInput>(() => {
    if (!record) return emptyPublication();
    const { id: _id, ...rest } = record;
    return rest;
  });
  const [doiText, setDoiText] = useState(record?.doi ?? "");
  const [busy, setBusy] = useState<"lookup" | "save" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof PublicationInput>(k: K, v: PublicationInput[K]) => setP((x) => ({ ...x, [k]: v }));

  const lookup = async () => {
    setError(null);
    setBusy("lookup");
    try {
      const found = await lookupDoi(doiText);
      setP((x) => ({ ...x, ...Object.fromEntries(Object.entries(found).filter(([, v]) => v !== null && v !== "" && !(Array.isArray(v) && v.length === 0))) }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lookup failed.");
    }
    setBusy(null);
  };

  const save = async () => {
    setError(null);
    if (!p.title.trim()) return setError("Please enter a title (or look up the DOI).");
    const payload = { ...p, doi: cleanDoi(doiText) ?? cleanDoi(p.doi), updated_by: updatedBy ?? null };
    setBusy("save");
    const { error: e } = record ? await db.from("publications").update(payload).eq("id", record.id) : await db.from("publications").insert([payload]);
    setBusy(null);
    if (e) return setError(e.code === "23505" ? "A publication with this DOI is already in the repository." : e.message);
    await refreshPublicSite(["/publications"]);
    onSaved(record ? "Publication saved." : "Publication added.");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="dialog" aria-modal="true" aria-label={record ? "Edit publication" : "Add publication"}>
      <div className="h-full w-full max-w-3xl overflow-y-auto bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
          <h3 className="text-lg font-bold text-[#2f3e2f]">{record ? "Edit publication" : "Add publication"}</h3>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-6 px-6 py-6">
          <div className="rounded-lg border border-[#316840]/20 bg-[#f2f8f5] p-4">
            <label className={label}>DOI</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input className={input} value={doiText} onChange={(e) => setDoiText(e.target.value)} placeholder="10.4314/nvj.v46i4.7 or https://doi.org/..." />
              <button onClick={lookup} disabled={!doiText || busy !== null} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#316840] px-4 py-2.5 text-white disabled:opacity-50">
                {busy === "lookup" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />} Fill in from DOI
              </button>
            </div>
            <p className="mt-1.5 text-xs text-gray-600">Fetches the title, authors, journal, year and pages from Crossref. Without a DOI, fill the fields in by hand and add a link.</p>
          </div>
          <div>
            <label className={label}>Title *</label>
            <textarea className={input} rows={2} value={p.title} onChange={(e) => set("title", e.target.value)} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className={label}>Type</label>
              <select className={input} value={p.type} onChange={(e) => set("type", e.target.value as PublicationInput["type"])}>
                {PUBLICATION_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className={label}>Year</label>
              <input className={input} inputMode="numeric" value={p.year ?? ""} onChange={(e) => set("year", e.target.value ? Number(e.target.value.replace(/\D/g, "")) || null : null)} />
            </div>
            <div>
              <label className={label}>Pages</label>
              <input className={input} value={p.pages ?? ""} onChange={(e) => set("pages", e.target.value || null)} />
            </div>
          </div>
          <div>
            <label className={label}>Authors (one per line, as "Surname, I.")</label>
            <textarea className={input} rows={4} value={p.authors.join("\n")} onChange={(e) => set("authors", lines(e.target.value))} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-3">
              <label className={label}>Journal, conference or publisher</label>
              <input className={input} value={p.venue ?? ""} onChange={(e) => set("venue", e.target.value || null)} />
            </div>
            <div>
              <label className={label}>Volume</label>
              <input className={input} value={p.volume ?? ""} onChange={(e) => set("volume", e.target.value || null)} />
            </div>
            <div>
              <label className={label}>Issue</label>
              <input className={input} value={p.issue ?? ""} onChange={(e) => set("issue", e.target.value || null)} />
            </div>
          </div>
          <div>
            <label className={label}>TCoEFS researchers on this work</label>
            <div className="grid max-h-56 grid-cols-1 gap-1 overflow-y-auto rounded-lg border border-gray-200 p-3 sm:grid-cols-2">
              {leadershipProfiles.map((m) => (
                <label key={m.slug} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" className="accent-[#316840]" checked={p.member_slugs.includes(m.slug)} onChange={(e) => set("member_slugs", e.target.checked ? [...p.member_slugs, m.slug] : p.member_slugs.filter((s) => s !== m.slug))} />
                  {m.name}
                </label>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label}>Link (when there is no DOI)</label>
              <input className={input} value={p.url ?? ""} onChange={(e) => set("url", e.target.value || null)} />
            </div>
            <div>
              <label className={label}>Open-access PDF (optional)</label>
              <div className="flex gap-2">
                <input className={input} value={p.pdf_url ?? ""} onChange={(e) => set("pdf_url", e.target.value || null)} placeholder="Paste a link or upload" />
                <label className="inline-flex shrink-0 cursor-pointer items-center rounded-lg border border-gray-300 px-3 text-sm hover:bg-gray-50">
                  Upload
                  <input
                    type="file"
                    accept="application/pdf"
                    className="sr-only"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const fd = new FormData();
                      fd.append("file", f);
                      const res = await fetch("/api/publications/upload", { method: "POST", body: fd });
                      const data = await res.json().catch(() => ({}));
                      if (res.ok && data.url) set("pdf_url", data.url);
                      else window.alert(data.error ?? "Upload failed.");
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
              <p className="mt-1 text-xs text-gray-500">Only for open-access papers (for example CC BY). Otherwise leave empty and the page links to the publisher.</p>
            </div>
          </div>
          <div>
            <label className={label}>Abstract (optional)</label>
            <textarea className={input} rows={5} value={p.abstract ?? ""} onChange={(e) => set("abstract", e.target.value || null)} />
          </div>
          <div>
            <label className={label}>Keywords (one per line)</label>
            <textarea className={input} rows={3} value={p.keywords.join("\n")} onChange={(e) => set("keywords", lines(e.target.value))} />
          </div>
          <label className="flex items-center gap-3">
            <input type="checkbox" className="h-4 w-4 accent-[#316840]" checked={p.is_published} onChange={(e) => set("is_published", e.target.checked)} />
            Show on the website
          </label>
          {error && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        </div>
        <div className="sticky bottom-0 flex gap-3 border-t border-gray-200 bg-white px-6 py-4">
          <button onClick={save} disabled={busy !== null} className="inline-flex items-center gap-2 rounded-lg bg-[#316840] px-5 py-2 text-white disabled:opacity-50">
            {busy === "save" && <Loader2 className="h-4 w-4 animate-spin" />} Save publication
          </button>
          <button onClick={onClose} className="rounded-lg border border-gray-300 px-5 py-2 text-gray-700">Cancel</button>
        </div>
      </div>
    </div>
  );
}

export function PublicationsPanel({ updatedBy }: { updatedBy?: string }) {
  const [rows, setRows] = useState<PublicationRecord[]>([]);
  const [missing, setMissing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<PublicationRecord | "new" | null>(null);
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await db.from("publications").select("*").order("year", { ascending: false, nullsFirst: false });
    if (error) setMissing(error.code === "42P01" || error.code === "PGRST205");
    setRows((data ?? []) as PublicationRecord[]);
    setLoading(false);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const shown = useMemo(() => {
    const t = q.toLowerCase();
    return rows.filter((r) => !t || [r.title, r.doi, r.venue, ...(r.authors ?? [])].join(" ").toLowerCase().includes(t));
  }, [rows, q]);

  const report = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(null), 5000);
  };

  if (loading) return <p className="text-gray-600">Loading…</p>;
  if (missing)
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        <h3 className="mb-2 font-semibold">One-time setup needed</h3>
        In Supabase open the <strong>SQL Editor</strong>, paste <code>supabase/publications.sql</code> from the project and click <strong>Run</strong>. Until then the
        public Publications page lists the publications on researchers&apos; profiles.
      </div>
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#2f3e2f]">Publications</h2>
          <p className="mt-1 max-w-2xl text-sm text-gray-600">
            The public repository at <a href="/publications" target="_blank" className="text-[#316840] underline">/publications</a>. Paste a DOI to fill in the details automatically.
            Publications on researchers&apos; profiles appear there too until they are added here.
          </p>
        </div>
        <button onClick={() => setEditing("new")} className="inline-flex items-center gap-2 rounded-lg bg-[#316840] px-4 py-2 text-white"><Plus className="h-4 w-4" /> Add publication</button>
      </div>
      {msg && <div role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{msg}</div>}
      <label className="relative block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, author, journal or DOI" className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3" />
      </label>
      {shown.length === 0 ? (
        <p className="rounded-lg border border-gray-200 bg-white p-6 text-gray-600">No publications yet. Add the first one above.</p>
      ) : (
        <ul className="divide-y divide-gray-100 overflow-hidden rounded-lg border border-gray-200 bg-white">
          {shown.map((r) => (
            <li key={r.id} className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center ${r.is_published ? "" : "bg-gray-50"}`}>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-gray-900">{r.title}{!r.is_published && <span className="ml-2 rounded bg-gray-200 px-2 py-0.5 text-xs">Hidden</span>}</p>
                <p className="truncate text-sm text-gray-600">{[r.year, r.venue, r.doi].filter(Boolean).join(" · ")}</p>
              </div>
              <div className="flex gap-1.5">
                <button onClick={() => setEditing(r)} className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm"><Pencil className="h-4 w-4" /> Edit</button>
                <button
                  onClick={async () => {
                    await db.from("publications").update({ is_published: !r.is_published }).eq("id", r.id);
                    await refreshPublicSite(["/publications"]);
                    load();
                  }}
                  aria-label={r.is_published ? "Hide" : "Show"}
                  className="rounded-lg border border-gray-300 px-2 py-1.5"
                >
                  {r.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
                <button
                  onClick={async () => {
                    if (!window.confirm(`Delete "${r.title}"?`)) return;
                    await db.from("publications").delete().eq("id", r.id);
                    await refreshPublicSite(["/publications"]);
                    load();
                    report("Publication deleted.");
                  }}
                  aria-label="Delete"
                  className="rounded-lg border border-red-200 px-2 py-1.5 text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && (
        <Editor
          record={editing === "new" ? null : editing}
          updatedBy={updatedBy}
          onClose={() => setEditing(null)}
          onSaved={(m) => {
            setEditing(null);
            load();
            report(m);
          }}
        />
      )}
    </div>
  );
}
