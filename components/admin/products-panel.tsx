"use client";

import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Eye, EyeOff, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { refreshPublicSite } from "@/lib/services/content";
import { GalleryUploadButton } from "@/components/admin/image-upload-field";
import { AVAILABILITY_LABEL, priceLabel, statusOf, type Availability, type ProductInput, type ProductRow } from "@/lib/content/shop";
import { slugify } from "@/lib/team/mapping";

const db = createClient();
const input = "w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#316840] focus:border-transparent";
const label = "block text-sm font-medium text-gray-700 mb-1";
const help = "text-xs text-gray-500 mt-1";

const empty = (order: number): ProductInput => ({
  slug: "", name: "", category: "", summary: "", details: null, price_naira: null, unit: "", photos: [],
  availability: "available", stock: null, min_quantity: 1, delivery: false, display_order: order, is_published: true,
});

const digits = (v: string) => (v.replace(/\D/g, "") === "" ? null : Number(v.replace(/\D/g, "").slice(0, 9)));

function Editor({ row, rows, onClose, onSaved, updatedBy }: { row: ProductRow | null; rows: ProductRow[]; onClose: () => void; onSaved: (m: string) => void; updatedBy?: string }) {
  const [p, setP] = useState<ProductInput>(() => {
    if (!row) return empty(rows.length);
    const { id: _id, updated_at: _at, ...rest } = row;
    return { ...rest, photos: rest.photos ?? [] };
  });
  const [slugTouched, setSlugTouched] = useState(!!row);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof ProductInput>(k: K, v: ProductInput[K]) =>
    setP((x) => ({ ...x, [k]: v, ...(k === "name" && !slugTouched ? { slug: slugify(String(v)) } : {}) }));

  const save = async () => {
    setError(null);
    if (!p.name.trim()) return setError("Please enter the product's name.");
    if (p.price_naira === 0) return setError("Please enter a price, or leave it empty to show \"Price on request\".");
    const slug = slugify(p.slug || p.name);
    if (!slug) return setError("Please enter a web address.");
    if (rows.some((r) => r.slug === slug && r.id !== row?.id)) return setError("Another product already uses this web address. Please change it.");
    const payload: Partial<ProductInput> & { updated_by: string | null } = {
      ...p, slug, name: p.name.trim(), category: p.category.trim(), unit: p.unit.trim(), min_quantity: Math.max(1, p.min_quantity || 1), updated_by: updatedBy ?? null,
    };
    // Leave stock alone unless it was edited: an order may have been confirmed
    // while this form was open.
    if (row && p.stock === row.stock) delete payload.stock;
    setSaving(true);
    const { error: err } = row ? await db.from("products").update(payload).eq("id", row.id) : await db.from("products").insert([payload]);
    setSaving(false);
    if (err) return setError(err.code === "23505" ? "Another product already uses this web address." : err.message);
    await refreshPublicSite(["/shop"]);
    onSaved(row ? "Product saved." : "Product added.");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="dialog" aria-modal="true" aria-label={row ? "Edit product" : "Add product"}>
      <div className="h-full w-full max-w-2xl overflow-y-auto bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
          <h3 className="text-lg font-bold text-[#2f3e2f]">{row ? "Edit product" : "Add product"}</h3>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-8 px-6 py-6">
          <section className="space-y-4">
            <div>
              <label htmlFor="pr-name" className={label}>Name *</label>
              <input id="pr-name" className={input} value={p.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Broiler chicken" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pr-price" className={label}>Price (₦)</label>
                <input id="pr-price" className={input} inputMode="numeric" value={p.price_naira?.toLocaleString("en-US") ?? ""} onChange={(e) => set("price_naira", digits(e.target.value))} />
                <p className={help}>Leave empty to show &quot;Price on request&quot;.</p>
              </div>
              <div>
                <label htmlFor="pr-unit" className={label}>Sold per</label>
                <input id="pr-unit" className={input} value={p.unit} onChange={(e) => set("unit", e.target.value)} placeholder="bird, kg, crate of 30" />
              </div>
            </div>
            <div>
              <label htmlFor="pr-category" className={label}>Group</label>
              <input id="pr-category" className={input} list="pr-categories" value={p.category} onChange={(e) => set("category", e.target.value)} placeholder="e.g. Poultry" />
              <datalist id="pr-categories">{[...new Set(rows.map((r) => r.category).filter(Boolean))].map((c) => <option key={c} value={c} />)}</datalist>
              <p className={help}>Products with the same group are shown together.</p>
            </div>
          </section>

          <section className="space-y-4">
            <h4 className="font-semibold text-gray-900">Availability</h4>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="pr-avail" className={label}>Label</label>
                <select id="pr-avail" className={input} value={p.availability} onChange={(e) => set("availability", e.target.value as Availability)}>
                  {Object.entries(AVAILABILITY_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="pr-stock" className={label}>In stock</label>
                <input id="pr-stock" className={input} inputMode="numeric" value={p.stock ?? ""} onChange={(e) => set("stock", digits(e.target.value))} placeholder="Not counted" />
              </div>
              <div>
                <label htmlFor="pr-min" className={label}>Smallest order</label>
                <input id="pr-min" className={input} inputMode="numeric" value={p.min_quantity || ""} onChange={(e) => set("min_quantity", digits(e.target.value) ?? 0)} />
              </div>
            </div>
            <p className={help}>Stock goes down when you confirm an order and comes back if you cancel it. At 0 the product shows as sold out. Leave it empty if you do not count this product.</p>
            <label className="flex items-start gap-3 rounded-lg border border-gray-200 p-4">
              <input type="checkbox" className="mt-1 h-4 w-4 accent-[#316840]" checked={p.delivery} onChange={(e) => set("delivery", e.target.checked)} />
              <span><span className="block font-medium text-gray-900">Can be delivered</span><span className="block text-sm text-gray-600">Untick for pickup only.</span></span>
            </label>
          </section>

          <section className="space-y-4">
            <h4 className="font-semibold text-gray-900">Description and photographs</h4>
            <div>
              <label htmlFor="pr-summary" className={label}>Summary (one or two sentences)</label>
              <textarea id="pr-summary" className={input} rows={2} value={p.summary} onChange={(e) => set("summary", e.target.value)} />
            </div>
            <div>
              <label htmlFor="pr-details" className={label}>More details (optional)</label>
              <textarea id="pr-details" className={input} rows={5} value={p.details ?? ""} onChange={(e) => set("details", e.target.value || null)} />
              <p className={help}>Leave an empty line between paragraphs.</p>
            </div>
            <div>
              {p.photos.length > 0 && (
                <ul className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {p.photos.map((src, i) => (
                    <li key={src} className="relative aspect-[4/3] overflow-hidden rounded-lg bg-gray-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />
                      <button type="button" onClick={() => set("photos", p.photos.filter((x) => x !== src))} aria-label="Remove photograph" className="absolute right-1 top-1 grid size-7 place-items-center rounded-full bg-black/60 text-white"><X className="h-4 w-4" /></button>
                      {i > 0 && <button type="button" onClick={() => set("photos", [src, ...p.photos.filter((x) => x !== src)])} className="absolute inset-x-1 bottom-1 rounded bg-black/60 py-1 text-xs text-white">Make main</button>}
                    </li>
                  ))}
                </ul>
              )}
              <GalleryUploadButton onAdd={(urls) => setP((x) => ({ ...x, photos: [...x.photos, ...urls] }))} />
              <p className={help}>The first photograph is the main one.</p>
            </div>
          </section>

          <section className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
              <div>
                <label htmlFor="pr-slug" className={label}>Web address</label>
                <div className="flex items-center gap-2">
                  <span className="shrink-0 text-sm text-gray-500">/shop/</span>
                  <input id="pr-slug" className={input} value={p.slug} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }} />
                </div>
                {row && p.slug !== row.slug && <p className="mt-1 text-xs text-amber-700">Changing this breaks links that have already been shared.</p>}
              </div>
              <div>
                <label htmlFor="pr-order" className={label}>Position</label>
                <input id="pr-order" className={input} inputMode="numeric" value={p.display_order} onChange={(e) => set("display_order", digits(e.target.value) ?? 0)} />
              </div>
            </div>
            <label className="flex items-start gap-3 rounded-lg border border-gray-200 p-4">
              <input type="checkbox" className="mt-1 h-4 w-4 accent-[#316840]" checked={p.is_published} onChange={(e) => set("is_published", e.target.checked)} />
              <span><span className="block font-medium text-gray-900">Show on the website</span><span className="block text-sm text-gray-600">Untick to keep it as a draft only administrators can see.</span></span>
            </label>
          </section>
          {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        </div>
        <div className="sticky bottom-0 flex gap-3 border-t border-gray-200 bg-white px-6 py-4">
          <button onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-[#316840] px-5 py-2 text-white disabled:opacity-50">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save product
          </button>
          <button onClick={onClose} className="rounded-lg border border-gray-300 px-5 py-2 text-gray-700">Cancel</button>
        </div>
      </div>
    </div>
  );
}

export function ShopSetupNotice() {
  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
      <h3 className="mb-2 font-semibold">One-time setup needed</h3>
      In Supabase open the <strong>SQL Editor</strong>, paste <code>supabase/shop.sql</code> from the project and click <strong>Run</strong>, then reload this page.
      Until then the Shop page says that products are on the way.
    </div>
  );
}

export function ProductsPanel({ updatedBy }: { updatedBy?: string }) {
  const [rows, setRows] = useState<ProductRow[]>([]);
  const [state, setState] = useState<"loading" | "missing" | "ready">("loading");
  const [editing, setEditing] = useState<ProductRow | "new" | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const report = (ok: boolean, text: string) => {
    setMsg({ ok, text });
    setTimeout(() => setMsg(null), 6000);
  };
  const load = useCallback(async () => {
    const { data, error } = await db.from("products").select("*").order("display_order").order("name");
    if (error?.code === "42P01" || error?.code === "PGRST205") return setState("missing");
    if (error) setMsg({ ok: false, text: `Products could not be loaded: ${error.message}` });
    setRows((data ?? []) as ProductRow[]);
    setState("ready");
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const finish = async (error: { message: string } | null, done: string) => {
    if (error) return report(false, error.message);
    await refreshPublicSite(["/shop"]);
    await load();
    report(true, done);
  };

  if (state === "loading") return <p className="text-gray-600">Loading…</p>;
  if (state === "missing") return <ShopSetupNotice />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#2f3e2f]">Products</h2>
          <p className="mt-1 max-w-2xl text-sm text-gray-600">Everything on the <a href="/shop" target="_blank" className="text-[#316840] underline">Shop page</a>.</p>
        </div>
        <button onClick={() => setEditing("new")} className="inline-flex items-center gap-2 rounded-lg bg-[#316840] px-4 py-2 text-white"><Plus className="h-4 w-4" /> Add product</button>
      </div>
      {msg && <p role="status" className={`rounded-lg border px-4 py-3 text-sm ${msg.ok ? "border-green-200 bg-green-50 text-green-800" : "border-red-200 bg-red-50 text-red-800"}`}>{msg.text}</p>}
      {rows.length === 0 ? (
        <p className="rounded-lg bg-white p-6 text-gray-600 shadow-sm">No products yet. Click <strong>Add product</strong> to start.</p>
      ) : (
        <ul className="divide-y divide-gray-200 overflow-hidden rounded-lg bg-white shadow-sm">
          {rows.map((r) => {
            const status = statusOf(r);
            return (
              <li key={r.id} className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center ${r.is_published ? "" : "bg-gray-50"}`}>
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md bg-gray-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {r.photos?.[0] && <img src={r.photos[0]} alt="" className="absolute inset-0 h-full w-full object-cover" />}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-gray-900">{r.name}{!r.is_published && <span className="ml-2 rounded bg-gray-200 px-2 py-0.5 text-xs">Hidden</span>}</p>
                    <p className="truncate text-sm text-gray-600">
                      {priceLabel({ price: r.price_naira, unit: r.unit })} · <span className={status === "sold_out" ? "text-red-700" : ""}>{AVAILABILITY_LABEL[status]}</span>{r.stock !== null && ` · ${r.stock} in stock`}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button onClick={() => setEditing(r)} className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm"><Pencil className="h-4 w-4" /> Edit</button>
                  {r.is_published && <a href={`/shop/${r.slug}`} target="_blank" rel="noreferrer" aria-label={`View ${r.name} on the site`} className="rounded-lg border border-gray-300 px-2 py-1.5"><ExternalLink className="h-4 w-4" /></a>}
                  <button
                    onClick={async () => finish((await db.from("products").update({ is_published: !r.is_published, updated_by: updatedBy ?? null }).eq("id", r.id)).error, r.is_published ? "Product hidden." : "Product is on the website.")}
                    aria-label={r.is_published ? `Hide ${r.name}` : `Show ${r.name}`}
                    className="rounded-lg border border-gray-300 px-2 py-1.5"
                  >
                    {r.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                  <button
                    onClick={async () => {
                      if (!window.confirm(`Delete "${r.name}"? Past orders are kept. Use Hide to keep it as a draft instead.`)) return;
                      finish((await db.from("products").delete().eq("id", r.id)).error, "Product deleted.");
                    }}
                    aria-label={`Delete ${r.name}`}
                    className="rounded-lg border border-red-200 px-2 py-1.5 text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {editing && (
        <Editor
          row={editing === "new" ? null : editing}
          rows={rows}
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
