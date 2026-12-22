"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Loader2, MessageCircle, Phone, RefreshCw, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { refreshPublicSite } from "@/lib/services/content";
import { ShopSetupNotice } from "@/components/admin/products-panel";
import { naira, type OrderRow, type OrderStatus } from "@/lib/content/shop";

const db = createClient();
const STATUS: Record<OrderStatus, { label: string; tone: string }> = {
  new: { label: "New", tone: "bg-amber-100 text-amber-900" },
  confirmed: { label: "Confirmed", tone: "bg-blue-100 text-blue-900" },
  collected: { label: "Collected", tone: "bg-green-100 text-green-900" },
  cancelled: { label: "Cancelled", tone: "bg-gray-200 text-gray-700" },
};
const FILTERS = ["open", "new", "confirmed", "collected", "cancelled", "all"] as const;
type Filter = (typeof FILTERS)[number];
const matches = (o: OrderRow, f: Filter) => f === "all" || (f === "open" ? o.status === "new" || o.status === "confirmed" : o.status === f);
const when = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" });
const button = "inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-50";

function OrderCard({ o, save, remove }: { o: OrderRow; save: (o: OrderRow, change: Partial<OrderRow>, done: string) => Promise<void>; remove: (o: OrderRow) => void }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(o.admin_note ?? "");
  const [total, setTotal] = useState(o.total_naira?.toString() ?? "");
  const act = async (change: Partial<OrderRow>, done: string) => {
    setBusy(true);
    await save(o, change, done);
    setBusy(false);
  };
  const totalValue = total === "" ? null : Number(total);
  const edited = note !== (o.admin_note ?? "") || totalValue !== o.total_naira;
  const hello = encodeURIComponent(`Hello ${o.customer_name}, this is TCoEFS, University of Jos, about your order ${o.order_no}: ${o.quantity} x ${o.product_name}.`);
  return (
    <li className="rounded-lg bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-gray-900">{o.order_no}</span>
            <span className={`rounded px-2 py-0.5 text-xs font-medium ${STATUS[o.status].tone}`}>{STATUS[o.status].label}</span>
            <span className={`rounded px-2 py-0.5 text-xs font-medium ${o.paid ? "bg-green-100 text-green-900" : "bg-gray-100 text-gray-600"}`}>{o.paid ? "Paid" : "Not paid"}</span>
          </p>
          <p className="mt-0.5 text-sm text-gray-500">{when.format(new Date(o.created_at))}</p>
        </div>
        <p className="text-right">
          <span className="block font-medium text-gray-900">{o.quantity} × {o.product_name}{o.unit && <span className="font-normal text-gray-500"> ({o.unit})</span>}</span>
          <span className="block text-sm text-gray-600">{o.total_naira === null ? "Price to be agreed" : naira(o.total_naira)}</span>
        </p>
      </div>
      <div className="mt-4 grid gap-4 border-t border-gray-100 pt-4 text-sm sm:grid-cols-2">
        <div className="min-w-0 space-y-1 break-words text-gray-700">
          <p className="font-medium text-gray-900">{o.customer_name}</p>
          <p>{o.phone}</p>
          {o.email && <p><a href={`mailto:${o.email}`} className="text-[#316840] underline">{o.email}</a></p>}
          <p>{o.method === "delivery" ? `Delivery to: ${o.address}` : "Pickup"}</p>
          {o.note && <p className="whitespace-pre-line text-gray-600">Note: {o.note}</p>}
          <p className="flex gap-2 pt-1.5">
            <a href={`tel:${o.phone}`} className={button}><Phone className="h-4 w-4" /> Call</a>
            <a href={`https://wa.me/${o.phone.slice(1)}?text=${hello}`} target="_blank" rel="noreferrer" className={button}><MessageCircle className="h-4 w-4" /> WhatsApp</a>
          </p>
        </div>
        <div className="space-y-2">
          <label className="block text-gray-700">Agreed total (₦), with any delivery cost
            <input inputMode="numeric" value={total} onChange={(e) => setTotal(e.target.value.replace(/\D/g, "").slice(0, 12))} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
          <label className="block text-gray-700">Staff note
            <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
          </label>
          {edited && <button disabled={busy} onClick={() => act({ admin_note: note.trim() || null, total_naira: totalValue }, "Saved.")} className={button}>Save total and note</button>}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
        {o.status === "new" && <button disabled={busy} onClick={() => act({ status: "confirmed" }, `${o.order_no} confirmed.`)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#316840] px-4 py-1.5 text-sm text-white disabled:opacity-50"><Check className="h-4 w-4" /> Confirm order</button>}
        {o.status === "confirmed" && <button disabled={busy} onClick={() => act({ status: "collected" }, `${o.order_no} collected.`)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#316840] px-4 py-1.5 text-sm text-white disabled:opacity-50"><Check className="h-4 w-4" /> Mark as collected</button>}
        {o.status !== "cancelled" && <button disabled={busy} onClick={() => act({ paid: !o.paid }, o.paid ? `${o.order_no} marked as not paid.` : `${o.order_no} marked as paid.`)} className={button}>{o.paid ? "Mark as not paid" : "Mark as paid"}</button>}
        {(o.status === "new" || o.status === "confirmed") && (
          <button disabled={busy} onClick={() => window.confirm(`Cancel order ${o.order_no}? Tell the buyer as well; the site does not message them.`) && act({ status: "cancelled" }, `${o.order_no} cancelled.`)} className={button}>Cancel order</button>
        )}
        {(o.status === "cancelled" || o.status === "collected") && <button disabled={busy} onClick={() => act({ status: o.status === "collected" ? "confirmed" : "new" }, `${o.order_no} reopened.`)} className={button}>Reopen</button>}
        {o.status === "cancelled" && <button disabled={busy} onClick={() => remove(o)} className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-700"><Trash2 className="h-4 w-4" /> Delete</button>}
        {busy && <Loader2 className="h-4 w-4 animate-spin text-gray-500" />}
      </div>
    </li>
  );
}

export function OrdersPanel({ updatedBy }: { updatedBy?: string }) {
  const [rows, setRows] = useState<OrderRow[]>([]);
  const [state, setState] = useState<"loading" | "missing" | "ready">("loading");
  const [filter, setFilter] = useState<Filter>("open");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await db.from("shop_orders").select("*").order("created_at", { ascending: false }).limit(1000);
    if (error?.code === "42P01" || error?.code === "PGRST205") return setState("missing");
    if (error) setMsg({ ok: false, text: `Orders could not be loaded: ${error.message}` });
    else setRows((data ?? []) as OrderRow[]);
    setState("ready");
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const save = async (o: OrderRow, change: Partial<OrderRow>, done: string) => {
    const { data, error } = await db.from("shop_orders").update({ ...change, updated_by: updatedBy ?? null }).eq("id", o.id).select();
    if (error || !data?.length) return setMsg({ ok: false, text: `${o.order_no}: ${error?.message ?? "the change was not saved."}` });
    if (change.status) await refreshPublicSite(["/shop"]); // stock may have changed
    await load();
    setMsg({ ok: true, text: done });
  };
  const remove = async (o: OrderRow) => {
    if (!window.confirm(`Delete order ${o.order_no} and the buyer's details for good?`)) return;
    const { error } = await db.from("shop_orders").delete().eq("id", o.id);
    await load();
    setMsg(error ? { ok: false, text: error.message } : { ok: true, text: `${o.order_no} deleted.` });
  };

  if (state === "loading") return <p className="text-gray-600">Loading…</p>;
  if (state === "missing") return <ShopSetupNotice />;
  const shown = rows.filter((o) => matches(o, filter));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#2f3e2f]">Orders</h2>
          <p className="mt-1 max-w-2xl text-sm text-gray-600">Check the stock, call the buyer, then confirm. Confirming takes the quantity out of stock; cancelling puts it back.</p>
        </div>
        <button onClick={load} className={button}><RefreshCw className="h-4 w-4" /> Refresh</button>
      </div>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f} className={`rounded-full border px-3.5 py-1.5 text-sm ${filter === f ? "border-[#316840] bg-[#316840] text-white" : "border-gray-300 bg-white text-gray-700"}`}>
            {f === "open" ? "To do" : f === "all" ? "All" : STATUS[f].label} ({rows.filter((o) => matches(o, f)).length})
          </button>
        ))}
      </div>
      {msg && <p role="status" className={`rounded-lg border px-4 py-3 text-sm ${msg.ok ? "border-green-200 bg-green-50 text-green-800" : "border-red-200 bg-red-50 text-red-800"}`}>{msg.text}</p>}
      {shown.length === 0 ? (
        <p className="rounded-lg bg-white p-6 text-gray-600 shadow-sm">{rows.length === 0 ? "No orders yet." : "No orders here."}</p>
      ) : (
        <ul className="space-y-4">{shown.map((o) => <OrderCard key={o.id} o={o} save={save} remove={remove} />)}</ul>
      )}
    </div>
  );
}
