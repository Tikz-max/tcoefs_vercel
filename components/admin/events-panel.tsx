"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Copy, DatabaseZap, ExternalLink, Eye, EyeOff, Loader2, Pencil, Plus, Search, Star, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { refreshPublicSite } from "@/lib/services/content";
import { GalleryUploadButton, ImageUploadField } from "@/components/admin/image-upload-field";
import { builtInEvents, eventDate, eventToInput, isUpcoming, rowToEvent, type EventInput, type EventRow } from "@/lib/content/events";
import { slugify } from "@/lib/team/mapping";

const db = createClient();
const input = "w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#316840] focus:border-transparent";
const label = "block text-sm font-medium text-gray-700 mb-1";
const help = "text-xs text-gray-500 mt-1";
const KINDS = ["Webinar", "Workshop", "Training", "Short course", "Conference", "Lecture", "Visit", "Study visit", "Evaluation", "Meeting", "Field work", "Enterprise", "Event"];
const SITE = "https://www.tcoefs-unijos.org";

const lines = (t: string) => t.split("\n").map((s) => s.trim()).filter(Boolean);
const empty = (): EventInput => ({
  slug: "", start_date: "", end_date: null, time: null, kind: "Webinar", title: "", place: "", summary: "", details: null,
  topics: [], audience: null, contact_name: null, contact_email: null, partners: [], flyer_url: null, photos: [],
  video_id: null, register_url: null, featured: false, is_published: true,
});

/** "https://youtu.be/abc", "watch?v=abc" or "abc" -> "abc" */
function youtubeId(v: string) {
  const t = v.trim();
  if (!t) return null;
  const m = t.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : /^[\w-]{11}$/.test(t) ? t : null;
}

function Editor({ row, takenSlugs, onClose, onSaved, updatedBy }: { row: EventRow | null; takenSlugs: string[]; onClose: () => void; onSaved: (m: string) => void; updatedBy?: string }) {
  const [e, setE] = useState<EventInput>(() => {
    if (!row) return empty();
    const { id: _id, ...rest } = row;
    return { ...rest, topics: rest.topics ?? [], partners: rest.partners ?? [], photos: rest.photos ?? [] };
  });
  const [slugTouched, setSlugTouched] = useState(!!row);
  const [monthOnly, setMonthOnly] = useState(!!row && row.start_date.length === 7);
  const [video, setVideo] = useState(row?.video_id ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof EventInput>(k: K, v: EventInput[K]) =>
    setE((x) => {
      const next = { ...x, [k]: v };
      if (k === "title" && !slugTouched) next.slug = slugify(String(v));
      return next;
    });

  const save = async () => {
    setError(null);
    if (!e.title.trim()) return setError("Please enter the event's title.");
    if (!/^\d{4}-\d{2}(-\d{2})?$/.test(e.start_date)) return setError("Please choose the event's date.");
    if (e.end_date && e.end_date < e.start_date) return setError("The end date is before the start date.");
    const slug = slugify(e.slug || e.title);
    if (!slug) return setError("Please enter a web address.");
    if (takenSlugs.includes(slug) && slug !== row?.slug) return setError("Another event already uses this web address. Please change it.");
    if (e.register_url && !/^https?:\/\//.test(e.register_url)) return setError("The registration link should start with https://");
    if (video && !youtubeId(video)) return setError("That does not look like a YouTube link.");
    const payload = { ...e, slug, end_date: e.end_date || null, video_id: youtubeId(video), updated_by: updatedBy ?? null };
    setSaving(true);
    const { error: err } = row ? await db.from("events").update(payload).eq("id", row.id) : await db.from("events").insert([payload]);
    setSaving(false);
    if (err) return setError(err.code === "23505" ? "Another event already uses this web address." : err.message);
    await refreshPublicSite(["/events"]);
    onSaved(row ? "Event saved." : "Event added.");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="dialog" aria-modal="true" aria-label={row ? "Edit event" : "Add event"}>
      <div className="h-full w-full max-w-3xl overflow-y-auto bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
          <h3 className="text-lg font-bold text-[#2f3e2f]">{row ? "Edit event" : "Add event"}</h3>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-8 px-6 py-6">
          <section className="space-y-4">
            <h4 className="font-semibold text-gray-900">The event</h4>
            <div>
              <label className={label}>Title *</label>
              <input className={input} value={e.title} onChange={(ev) => set("title", ev.target.value)} placeholder="e.g. Sheep and Goat Nutrition and Grazing Management Training" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={label}>Type</label>
                <select className={input} value={e.kind} onChange={(ev) => set("kind", ev.target.value)}>
                  {[...new Set([...KINDS, e.kind])].map((k) => <option key={k}>{k}</option>)}
                </select>
              </div>
              <div>
                <label className={label}>Venue</label>
                <input className={input} value={e.place} onChange={(ev) => set("place", ev.target.value)} placeholder="e.g. Online (Zoom) or Veterinary Teaching Hospital, University of Jos" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={label}>Date *</label>
                {monthOnly ? (
                  <input className={input} type="month" value={e.start_date.slice(0, 7)} onChange={(ev) => set("start_date", ev.target.value)} />
                ) : (
                  <input className={input} type="date" value={e.start_date.length === 10 ? e.start_date : ""} onChange={(ev) => set("start_date", ev.target.value)} />
                )}
                <label className="mt-1.5 flex items-center gap-2 text-xs text-gray-600">
                  <input type="checkbox" className="accent-[#316840]" checked={monthOnly} onChange={(ev) => { setMonthOnly(ev.target.checked); set("start_date", ev.target.checked ? e.start_date.slice(0, 7) : ""); set("end_date", null); }} />
                  Only the month is known
                </label>
              </div>
              <div>
                <label className={label}>Ends (if more than one day)</label>
                <input className={input} type="date" disabled={monthOnly} value={e.end_date ?? ""} onChange={(ev) => set("end_date", ev.target.value || null)} />
              </div>
              <div>
                <label className={label}>Time</label>
                <input className={input} value={e.time ?? ""} onChange={(ev) => set("time", ev.target.value || null)} placeholder="2:00 pm to 3:00 pm WAT" />
              </div>
            </div>
            <div>
              <label className={label}>Registration link</label>
              <input className={input} value={e.register_url ?? ""} onChange={(ev) => set("register_url", ev.target.value.trim() || null)} placeholder="https://zoom.us/meeting/register/..." />
              <p className={help}>Shows a Register button until the event&apos;s last day has passed.</p>
            </div>
            <div>
              <label className={label}>Web address</label>
              <div className="flex items-center gap-2">
                <span className="shrink-0 text-sm text-gray-500">/events/</span>
                <input className={input} value={e.slug} onChange={(ev) => { setSlugTouched(true); set("slug", ev.target.value); }} />
              </div>
              {row && e.slug !== row.slug && <p className="mt-1 text-xs text-amber-700">Changing this breaks links that have already been shared.</p>}
            </div>
          </section>

          <section className="space-y-4">
            <h4 className="font-semibold text-gray-900">Description</h4>
            <div>
              <label className={label}>Summary (one or two sentences)</label>
              <textarea className={input} rows={3} value={e.summary} onChange={(ev) => set("summary", ev.target.value)} />
            </div>
            <div>
              <label className={label}>More details (optional)</label>
              <textarea className={input} rows={5} value={e.details ?? ""} onChange={(ev) => set("details", ev.target.value || null)} />
              <p className={help}>Leave an empty line between paragraphs. Shown on the event&apos;s own page.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={label}>What participants will learn (one per line)</label>
                <textarea className={input} rows={5} value={e.topics.join("\n")} onChange={(ev) => set("topics", lines(ev.target.value))} />
              </div>
              <div>
                <label className={label}>Partners (one per line)</label>
                <textarea className={input} rows={5} value={e.partners.join("\n")} onChange={(ev) => set("partners", lines(ev.target.value))} placeholder="U.S. Livestock Genetics Export" />
              </div>
            </div>
            <div>
              <label className={label}>Open to</label>
              <input className={input} value={e.audience ?? ""} onChange={(ev) => set("audience", ev.target.value || null)} placeholder="Veterinarians, animal scientists, students, farmers..." />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={label}>Enquiries: name</label>
                <input className={input} value={e.contact_name ?? ""} onChange={(ev) => set("contact_name", ev.target.value || null)} placeholder="Prof. Dauda Bawa" />
              </div>
              <div>
                <label className={label}>Enquiries: email</label>
                <input className={input} type="email" value={e.contact_email ?? ""} onChange={(ev) => set("contact_email", ev.target.value || null)} placeholder="bawadb@unijos.edu.ng" />
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h4 className="font-semibold text-gray-900">Flyer, photographs and film</h4>
            <ImageUploadField label="Flyer" value={e.flyer_url ?? ""} onChange={(url) => set("flyer_url", url || null)} help="Used beside the details and as the picture when the event's link is shared." />
            <div>
              <label className={label}>Photographs</label>
              {e.photos.length > 0 && (
                <ul className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {e.photos.map((src) => (
                    <li key={src} className="group relative aspect-[4/3] overflow-hidden rounded-lg bg-gray-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />
                      <button type="button" onClick={() => set("photos", e.photos.filter((p) => p !== src))} aria-label="Remove photograph" className="absolute right-1 top-1 grid size-7 place-items-center rounded-full bg-black/60 text-white">
                        <X className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <GalleryUploadButton onAdd={(urls) => set("photos", [...e.photos, ...urls])} />
              <p className={help}>The first photograph is used as the banner on the event&apos;s page.</p>
            </div>
            <div>
              <label className={label}>YouTube film (link)</label>
              <input className={input} value={video} onChange={(ev) => setVideo(ev.target.value)} placeholder="https://youtu.be/..." />
            </div>
          </section>

          <section className="space-y-3">
            <label className="flex items-start gap-3 rounded-lg border border-gray-200 p-4">
              <input type="checkbox" className="mt-1 h-4 w-4 accent-[#316840]" checked={e.featured} onChange={(ev) => set("featured", ev.target.checked)} />
              <span>
                <span className="block font-medium text-gray-900">Feature on the homepage</span>
                <span className="block text-sm text-gray-600">Shows a banner for this event on the homepage until it has taken place.</span>
              </span>
            </label>
            <label className="flex items-start gap-3 rounded-lg border border-gray-200 p-4">
              <input type="checkbox" className="mt-1 h-4 w-4 accent-[#316840]" checked={e.is_published} onChange={(ev) => set("is_published", ev.target.checked)} />
              <span>
                <span className="block font-medium text-gray-900">Show on the website</span>
                <span className="block text-sm text-gray-600">Untick to keep it as a draft only administrators can see.</span>
              </span>
            </label>
          </section>
          {error && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        </div>
        <div className="sticky bottom-0 flex gap-3 border-t border-gray-200 bg-white px-6 py-4">
          <button onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-[#316840] px-5 py-2 text-white disabled:opacity-50">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save event
          </button>
          <button onClick={onClose} className="rounded-lg border border-gray-300 px-5 py-2 text-gray-700">Cancel</button>
        </div>
      </div>
    </div>
  );
}

export function EventsPanel({ updatedBy }: { updatedBy?: string }) {
  const [rows, setRows] = useState<EventRow[]>([]);
  const [missing, setMissing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<EventRow | "new" | null>(null);
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await db.from("events").select("*").order("start_date", { ascending: false });
    if (error) setMissing(error.code === "42P01" || error.code === "PGRST205");
    setRows((data ?? []) as EventRow[]);
    setLoading(false);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const report = (ok: boolean, text: string) => {
    setMsg({ ok, text });
    setTimeout(() => setMsg(null), 5000);
  };

  const shown = useMemo(() => {
    const t = q.toLowerCase();
    return rows.filter((r) => !t || `${r.title} ${r.kind} ${r.place} ${r.start_date}`.toLowerCase().includes(t));
  }, [rows, q]);
  const upcomingRows = shown.filter((r) => isUpcoming(rowToEvent(r)));
  const pastRows = shown.filter((r) => !isUpcoming(rowToEvent(r)));

  const importBuiltIn = async () => {
    setBusy(true);
    const have = new Set(rows.map((r) => r.slug));
    const toAdd = builtInEvents.filter((e) => !have.has(e.slug)).map((e) => ({ ...eventToInput(e), updated_by: updatedBy ?? null }));
    const { error } = toAdd.length ? await db.from("events").insert(toAdd) : { error: null };
    setBusy(false);
    if (error) return report(false, error.message);
    await refreshPublicSite(["/events"]);
    await load();
    report(true, `${toAdd.length} event(s) imported. The website now uses this list.`);
  };

  const copyLink = async (slug: string) => {
    try {
      await navigator.clipboard.writeText(`${SITE}/events/${slug}`);
      report(true, "Link copied. Paste it into WhatsApp, email or social media.");
    } catch {
      window.prompt("Copy this link", `${SITE}/events/${slug}`);
    }
  };

  if (loading) return <p className="text-gray-600">Loading…</p>;
  if (missing)
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        <h3 className="mb-2 font-semibold">One-time setup needed</h3>
        In Supabase open the <strong>SQL Editor</strong>, paste <code>supabase/events.sql</code> from the project and click <strong>Run</strong>, then reload this page and
        click <strong>Import current events</strong>. Until then the Events page shows its built-in list.
      </div>
    );

  const Row = ({ r }: { r: EventRow }) => {
    const ev = rowToEvent(r);
    const cover = ev.photos[0] ?? ev.flyer;
    return (
      <li className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center ${r.is_published ? "" : "bg-gray-50"}`}>
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md bg-gray-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {cover && <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover" />}
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium text-gray-900">
              {r.title}
              {r.featured && <Star className="ml-1.5 inline h-4 w-4 fill-amber-400 text-amber-400" aria-label="Featured" />}
              {!r.is_published && <span className="ml-2 rounded bg-gray-200 px-2 py-0.5 text-xs">Hidden</span>}
            </p>
            <p className="truncate text-sm text-gray-600">{r.kind} · {eventDate(ev)}{r.time ? ` · ${r.time}` : ""} · {r.place}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button onClick={() => setEditing(r)} className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm"><Pencil className="h-4 w-4" /> Edit</button>
          <button onClick={() => copyLink(r.slug)} className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm"><Copy className="h-4 w-4" /> Copy link</button>
          {r.is_published && <a href={`/events/${r.slug}`} target="_blank" rel="noreferrer" aria-label="View on the site" className="rounded-lg border border-gray-300 px-2 py-1.5"><ExternalLink className="h-4 w-4" /></a>}
          <button
            onClick={async () => {
              await db.from("events").update({ is_published: !r.is_published, updated_by: updatedBy ?? null }).eq("id", r.id);
              await refreshPublicSite(["/events"]);
              load();
            }}
            aria-label={r.is_published ? "Hide" : "Show"}
            className="rounded-lg border border-gray-300 px-2 py-1.5"
          >
            {r.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
          <button
            onClick={async () => {
              if (!window.confirm(`Delete "${r.title}"? Links to its page will stop working. Use Hide to keep it as a draft instead.`)) return;
              await db.from("events").delete().eq("id", r.id);
              await refreshPublicSite(["/events"]);
              load();
              report(true, "Event deleted.");
            }}
            aria-label="Delete"
            className="rounded-lg border border-red-200 px-2 py-1.5 text-red-700"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </li>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#2f3e2f]">Events</h2>
          <p className="mt-1 max-w-2xl text-sm text-gray-600">
            Everything on the <a href="/events" target="_blank" className="text-[#316840] underline">Events page</a>. Each event has its own shareable page; upcoming
            events show a Register button and move to past events by themselves.
          </p>
        </div>
        {rows.length > 0 && (
          <button onClick={() => setEditing("new")} className="inline-flex items-center gap-2 rounded-lg bg-[#316840] px-4 py-2 text-white"><Plus className="h-4 w-4" /> Add event</button>
        )}
      </div>
      {msg && <div role="status" className={`rounded-lg px-4 py-3 text-sm ${msg.ok ? "border border-green-200 bg-green-50 text-green-800" : "border border-red-200 bg-red-50 text-red-800"}`}>{msg.text}</div>}

      {rows.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h3 className="font-semibold text-gray-900">Start managing events here</h3>
          <p className="mt-2 max-w-2xl text-sm text-gray-600">
            The Events page currently shows its built-in list of {builtInEvents.length} events. Import it once, then add and edit events from this tab.
          </p>
          <button onClick={importBuiltIn} disabled={busy} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#316840] px-4 py-2 text-white disabled:opacity-50">
            <DatabaseZap className="h-4 w-4" /> {busy ? "Importing…" : "Import current events"}
          </button>
        </div>
      ) : (
        <>
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Search events" className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3" />
          </label>
          {[["Upcoming", upcomingRows], ["Past events", pastRows]].map(([title, list]) => (
            <section key={title as string} className="space-y-3">
              <h3 className="font-semibold text-gray-900">{title as string} <span className="font-normal text-gray-500">({(list as EventRow[]).length})</span></h3>
              {(list as EventRow[]).length === 0 ? (
                <p className="rounded-lg border border-dashed border-gray-300 bg-white p-4 text-sm text-gray-500">{title === "Upcoming" ? "No upcoming events. Add one with the button above." : "None."}</p>
              ) : (
                <ul className="divide-y divide-gray-100 overflow-hidden rounded-lg border border-gray-200 bg-white">
                  {(list as EventRow[]).map((r) => <Row key={r.id} r={r} />)}
                </ul>
              )}
            </section>
          ))}
        </>
      )}

      {editing && (
        <Editor
          row={editing === "new" ? null : editing}
          takenSlugs={rows.map((r) => r.slug)}
          updatedBy={updatedBy}
          onClose={() => setEditing(null)}
          onSaved={(m) => {
            setEditing(null);
            load();
            report(true, m);
          }}
        />
      )}
    </div>
  );
}
