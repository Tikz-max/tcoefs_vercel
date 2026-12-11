"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, DatabaseZap, Eye, EyeOff, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { refreshPublicSite } from "@/lib/services/content";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { builtInRows, type StoryInput, type StoryRow } from "@/lib/content/stories";

const db = createClient();
const input = "w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#316840] focus:border-transparent";
const label = "block text-sm font-medium text-gray-700 mb-1";
const help = "text-xs text-gray-500 mt-1";

const KINDS = {
  spotlight: { title: "Homepage Spotlight", blurb: "The large cards under \"What we are working on\" on the homepage. Three to six work best.", noun: "spotlight card" },
  news: { title: "Latest from the Centre", blurb: "News tiles on the homepage and in the strip above the footer of every page. The first one is shown largest.", noun: "news item" },
} as const;

function Editor({ row, kind, nextOrder, onClose, onSaved, updatedBy }: { row: StoryRow | null; kind: StoryRow["kind"]; nextOrder: number; onClose: () => void; onSaved: () => void; updatedBy?: string }) {
  const [s, setS] = useState<StoryInput>(() =>
    row
      ? (({ id: _id, ...rest }) => rest)(row)
      : { kind, label: "", date_label: "", title: "", body: "", image: "", alt: "", href: "", cta: "", display_order: nextOrder, is_published: true },
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof StoryInput>(k: K, v: StoryInput[K]) => setS((x) => ({ ...x, [k]: v }));
  const spot = s.kind === "spotlight";

  const save = async () => {
    setError(null);
    if (!s.title.trim()) return setError("Please enter a title.");
    if (!s.image) return setError("Please upload a photograph.");
    if (!s.alt.trim()) return setError("Please describe the photograph (for people who cannot see it).");
    if (s.href && !/^(\/|https?:\/\/)/.test(s.href)) return setError("The link should start with / (a page on this site) or https://");
    const payload = { ...s, updated_by: updatedBy ?? null };
    setSaving(true);
    const { error: err } = row ? await db.from("stories").update(payload).eq("id", row.id) : await db.from("stories").insert([payload]);
    setSaving(false);
    if (err) return setError(err.message);
    await refreshPublicSite(["/stories"]);
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="dialog" aria-modal="true">
      <div className="h-full w-full max-w-2xl overflow-y-auto bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
          <h3 className="text-lg font-bold text-[#2f3e2f]">{row ? "Edit" : "Add"} {KINDS[s.kind].noun}</h3>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-5 px-6 py-6">
          {spot ? (
            <div>
              <label className={label}>Small heading</label>
              <input className={input} value={s.label ?? ""} onChange={(e) => set("label", e.target.value)} placeholder="e.g. Research farm" />
            </div>
          ) : (
            <div>
              <label className={label}>Date</label>
              <input className={input} value={s.date_label ?? ""} onChange={(e) => set("date_label", e.target.value)} placeholder="e.g. November 2026" />
            </div>
          )}
          <div>
            <label className={label}>Title *</label>
            <input className={input} value={s.title} onChange={(e) => set("title", e.target.value)} />
          </div>
          <div>
            <label className={label}>Text</label>
            <textarea className={input} rows={4} value={s.body} onChange={(e) => set("body", e.target.value)} />
            <p className={help}>One or two sentences. Keep to facts the Centre has published.</p>
          </div>
          <ImageUploadField label="Photograph *" value={s.image} onChange={(url) => set("image", url)} help="A landscape photograph works best." />
          <div>
            <label className={label}>Describe the photograph *</label>
            <input className={input} value={s.alt} onChange={(e) => set("alt", e.target.value)} placeholder="e.g. Students in the milking parlour at Arla Dano" />
            <p className={help}>Read aloud to visitors who cannot see images, and used by search engines.</p>
          </div>
          {spot && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={label}>Button text</label>
                <input className={input} value={s.cta ?? ""} onChange={(e) => set("cta", e.target.value)} placeholder="e.g. See the training" />
              </div>
              <div>
                <label className={label}>Button link</label>
                <input className={input} value={s.href ?? ""} onChange={(e) => set("href", e.target.value)} placeholder="/events/... or https://..." />
              </div>
            </div>
          )}
          {!spot && (
            <div>
              <label className={label}>Link to the full story</label>
              <input className={input} value={s.href ?? ""} onChange={(e) => set("href", e.target.value)} placeholder="https://blog.tcoefs-unijos.org/news/..." />
              <p className="mt-1 text-sm text-gray-600">Paste the blog post's address so the card opens it. Leave empty for a card without a link.</p>
            </div>
          )}
          <label className="flex items-start gap-3 rounded-lg border border-gray-200 p-4">
            <input type="checkbox" className="mt-1 h-4 w-4 accent-[#316840]" checked={s.is_published} onChange={(e) => set("is_published", e.target.checked)} />
            <span><span className="block font-medium text-gray-900">Show on the website</span><span className="block text-sm text-gray-600">Untick to keep it as a draft.</span></span>
          </label>
          {error && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        </div>
        <div className="sticky bottom-0 flex gap-3 border-t border-gray-200 bg-white px-6 py-4">
          <button onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-[#316840] px-5 py-2 text-white disabled:opacity-50">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save
          </button>
          <button onClick={onClose} className="rounded-lg border border-gray-300 px-5 py-2 text-gray-700">Cancel</button>
        </div>
      </div>
    </div>
  );
}

export function StoriesPanel({ updatedBy }: { updatedBy?: string }) {
  const [rows, setRows] = useState<StoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<{ row: StoryRow | null; kind: StoryRow["kind"] } | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await db.from("stories").select("*").order("display_order");
    if (error) setMissing(error.code === "42P01" || error.code === "PGRST205");
    setRows((data ?? []) as StoryRow[]);
    setLoading(false);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const flash = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(null), 5000);
  };
  const after = async (m?: string) => {
    await refreshPublicSite(["/stories"]);
    await load();
    if (m) flash(m);
  };

  const importBuiltIn = async () => {
    setBusy(true);
    const { error } = await db.from("stories").insert(builtInRows().map((r) => ({ ...r, updated_by: updatedBy ?? null })));
    setBusy(false);
    if (error) return flash(error.message);
    after("Current Spotlight and news imported. Edit them here from now on.");
  };

  const move = async (list: StoryRow[], i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const reordered = [...list];
    [reordered[i], reordered[j]] = [reordered[j], reordered[i]];
    await Promise.all(reordered.map((r, k) => (r.display_order === k ? null : db.from("stories").update({ display_order: k }).eq("id", r.id))));
    after();
  };

  if (loading) return <p className="text-gray-600">Loading…</p>;
  if (missing)
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        <h3 className="mb-2 font-semibold">One-time setup needed</h3>
        In Supabase open the <strong>SQL Editor</strong>, paste <code>supabase/stories.sql</code> from the project and click <strong>Run</strong>, then reload this page and
        click <strong>Import current content</strong>. Until then the homepage shows its built-in Spotlight and news.
      </div>
    );

  if (rows.length === 0)
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="text-xl font-bold text-[#2f3e2f]">Spotlight &amp; News</h2>
        <p className="mt-2 max-w-2xl text-sm text-gray-600">The homepage currently shows its built-in Spotlight cards and news tiles. Import them once, then edit, reorder and add new ones here.</p>
        <button onClick={importBuiltIn} disabled={busy} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#316840] px-4 py-2 text-white disabled:opacity-50">
          <DatabaseZap className="h-4 w-4" /> {busy ? "Importing…" : "Import current content"}
        </button>
        {msg && <p className="mt-3 text-sm text-red-700">{msg}</p>}
      </div>
    );

  return (
    <div className="space-y-10">
      {msg && <div role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{msg}</div>}
      {(Object.keys(KINDS) as StoryRow["kind"][]).map((kind) => {
        const list = rows.filter((r) => r.kind === kind).sort((a, b) => a.display_order - b.display_order);
        return (
          <section key={kind} className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#2f3e2f]">{KINDS[kind].title}</h2>
                <p className="mt-1 max-w-2xl text-sm text-gray-600">{KINDS[kind].blurb}</p>
              </div>
              <button onClick={() => setEditing({ row: null, kind })} className="inline-flex items-center gap-2 rounded-lg bg-[#316840] px-4 py-2 text-white"><Plus className="h-4 w-4" /> Add {KINDS[kind].noun}</button>
            </div>
            {list.length === 0 ? (
              <p className="rounded-lg border border-dashed border-gray-300 bg-white p-4 text-sm text-gray-500">None yet. The built-in items are shown until you add one.</p>
            ) : (
              <ul className="divide-y divide-gray-100 overflow-hidden rounded-lg border border-gray-200 bg-white">
                {list.map((r, i) => (
                  <li key={r.id} className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center ${r.is_published ? "" : "bg-gray-50"}`}>
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                      <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md bg-gray-200">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={r.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-gray-900">{r.title}{!r.is_published && <span className="ml-2 rounded bg-gray-200 px-2 py-0.5 text-xs">Hidden</span>}</p>
                        <p className="truncate text-sm text-gray-600">{kind === "spotlight" ? r.label : r.date_label}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button onClick={() => move(list, i, -1)} disabled={i === 0} aria-label="Move up" className="rounded-lg border border-gray-300 px-2 py-1.5 disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                      <button onClick={() => move(list, i, 1)} disabled={i === list.length - 1} aria-label="Move down" className="rounded-lg border border-gray-300 px-2 py-1.5 disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
                      <button onClick={() => setEditing({ row: r, kind })} className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm"><Pencil className="h-4 w-4" /> Edit</button>
                      <button
                        onClick={async () => {
                          await db.from("stories").update({ is_published: !r.is_published, updated_by: updatedBy ?? null }).eq("id", r.id);
                          after();
                        }}
                        aria-label={r.is_published ? "Hide" : "Show"}
                        className="rounded-lg border border-gray-300 px-2 py-1.5"
                      >
                        {r.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                      <button
                        onClick={async () => {
                          if (!window.confirm(`Delete "${r.title}"?`)) return;
                          await db.from("stories").delete().eq("id", r.id);
                          after("Deleted.");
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
          </section>
        );
      })}
      {editing && (
        <Editor
          row={editing.row}
          kind={editing.kind}
          nextOrder={rows.filter((r) => r.kind === editing.kind).length}
          updatedBy={updatedBy}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            after("Saved. The homepage updates within a minute.");
          }}
        />
      )}
    </div>
  );
}
