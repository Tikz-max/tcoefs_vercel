"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Loader2, Minus, Plus } from "lucide-react";
import { SubmitButton } from "@/components/site/ui";
import { MAX_QUANTITY, naira, parseOrder, priceLabel, type Product } from "@/lib/content/shop";
import { site } from "@/lib/site";

type Placed = { order_no: string; product_name: string; quantity: number; total_naira: number | null };

/** Order form on a product's page. No payment is taken here. */
export function OrderForm({ product: p }: { product: Product }) {
  const min = p.minQuantity;
  const max = p.stock ?? MAX_QUANTITY;
  const [quantity, setQuantity] = useState(String(min));
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", note: "", website: "" });
  const [method, setMethod] = useState<"pickup" | "delivery">("pickup");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placed, setPlaced] = useState<Placed | null>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (placed) doneRef.current?.focus();
  }, [placed]);

  const n = Number(quantity);
  const valid = Number.isInteger(n) && n >= 1;
  const step = (by: number) => {
    setError(null);
    setQuantity(String(Math.min(max, Math.max(min, (valid ? n : min) + by))));
  };
  const field = (k: keyof typeof form) => ({
    id: `order-${k}`,
    name: k,
    value: form[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value })),
    className: "field",
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const order = { slug: p.slug, quantity, method, ...form };
    const checked = parseOrder(order);
    if (!checked.ok) return setError(checked.error);
    if (n < min) return setError(`The smallest order for this product is ${min}.`);
    if (n > max) return setError(`Only ${max} left. Please order ${max} or fewer.`);
    setSending(true);
    try {
      const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order) });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) setError(data?.error ?? `Your order was not saved. Please try again, or call ${site.phone}.`);
      else setPlaced(data.order);
    } catch {
      setError(`We could not confirm your order. Check your connection, then call ${site.phone} before ordering again.`);
    }
    setSending(false);
  };

  if (placed)
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className="outline-none">
        <span className="grid size-12 place-items-center rounded-full bg-pine text-white"><Check className="size-6" /></span>
        <h2 className="mt-5 font-display text-[1.5rem] font-bold tracking-[-0.02em] text-ink">Order received</h2>
        <p className="mt-2 text-stone">Your order number is</p>
        <p className="mt-1 font-display text-[1.75rem] font-bold text-pine">{placed.order_no}</p>
        <p className="mt-4 border-t border-line pt-4 text-ink">
          {placed.quantity} × {placed.product_name}
          {placed.total_naira !== null && <>, <strong>{naira(placed.total_naira)}</strong></>}
        </p>
        <p className="mt-3 text-stone">Please keep this number. We will call you to confirm the stock, the {method === "delivery" ? "delivery cost" : "pickup time"} and how to pay. Do not send any money before that call.</p>
        <p className="mt-3 text-stone">Questions? Call <a href={site.phoneHref} className="font-semibold text-pine underline underline-offset-4">{site.phone}</a>.</p>
      </div>
    );

  const Radio = ({ value, label, help }: { value: "pickup" | "delivery"; label: string; help: string }) => (
    <label className={`flex cursor-pointer items-start gap-3 rounded-[6px] border p-3.5 transition-colors ${method === value ? "border-pine bg-pine/[0.04]" : "border-line hover:border-stone/50"}`}>
      <input type="radio" name="method" value={value} checked={method === value} onChange={() => setMethod(value)} className="mt-1 size-4 accent-pine" />
      <span><span className="block font-semibold text-ink">{label}</span><span className="block text-[0.875rem] leading-snug text-stone">{help}</span></span>
    </label>
  );

  return (
    <form onSubmit={submit} onChange={() => setError(null)} noValidate className="space-y-5">
      <div>
        <h2 className="font-display text-[1.35rem] font-bold tracking-[-0.02em] text-ink">Order this product</h2>
        <p className="mt-1 text-[0.95rem] text-stone">No payment now. We call you to confirm first.</p>
      </div>

      <div>
        <label htmlFor="order-quantity" className="field-label">Quantity{p.unit && ` (${p.unit})`}</label>
        <div className="mt-1.5 flex items-center gap-2">
          <button type="button" onClick={() => step(-1)} disabled={valid && n <= min} aria-label="One fewer" className="grid size-11 shrink-0 place-items-center rounded-[6px] border border-line text-ink hover:bg-mist disabled:opacity-40"><Minus className="size-4" /></button>
          <input id="order-quantity" inputMode="numeric" value={quantity} onChange={(e) => setQuantity(e.target.value.replace(/\D/g, "").slice(0, 5))} className="field !mt-0 !w-24 text-center font-semibold tabular-nums" />
          <button type="button" onClick={() => step(1)} disabled={valid && n >= max} aria-label="One more" className="grid size-11 shrink-0 place-items-center rounded-[6px] border border-line text-ink hover:bg-mist disabled:opacity-40"><Plus className="size-4" /></button>
        </div>
        {(min > 1 || p.stock !== null) && (
          <p className="mt-1.5 text-[0.85rem] text-stone">{[min > 1 && `Smallest order: ${min}`, p.stock !== null && `${p.stock} in stock`].filter(Boolean).join(". ")}.</p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <div><label htmlFor="order-name" className="field-label">Your name</label><input {...field("name")} autoComplete="name" required maxLength={120} /></div>
        <div><label htmlFor="order-phone" className="field-label">Phone number</label><input {...field("phone")} type="tel" autoComplete="tel" required placeholder="0803 000 0000" /></div>
      </div>
      <div><label htmlFor="order-email" className="field-label">Email <span className="font-normal text-stone">(optional)</span></label><input {...field("email")} type="email" autoComplete="email" /></div>

      {p.delivery ? (
        <fieldset>
          <legend className="field-label">How would you like to get it?</legend>
          <div className="mt-1.5 grid gap-2">
            {Radio({ value: "pickup", label: "Pickup", help: "Collect it from the Centre in Jos." })}
            {Radio({ value: "delivery", label: "Delivery", help: "We agree the delivery cost when we call." })}
          </div>
        </fieldset>
      ) : (
        <p className="rounded-[6px] bg-mist px-4 py-3 text-[0.925rem] text-ink">For pickup from the Centre in Jos. We agree a time when we call.</p>
      )}
      {method === "delivery" && (
        <div><label htmlFor="order-address" className="field-label">Delivery address</label><textarea {...field("address")} rows={2} autoComplete="street-address" required maxLength={400} /></div>
      )}
      <div><label htmlFor="order-note" className="field-label">Note <span className="font-normal text-stone">(optional)</span></label><textarea {...field("note")} rows={2} maxLength={1000} /></div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={field("website").onChange} className="absolute -left-[9999px] h-0 w-0 opacity-0" />

      <div className="flex items-baseline justify-between gap-4 border-t border-line pt-4">
        <span className="font-semibold text-ink">{p.price === null ? "Price" : "Total"}</span>
        <span aria-live="polite" className="font-display text-[1.35rem] font-bold tabular-nums text-ink">{p.price === null ? priceLabel(p) : valid ? naira(p.price * n) : "–"}</span>
      </div>
      {error && <p role="alert" className="rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-[0.95rem] text-red-800">{error}</p>}
      <SubmitButton disabled={sending} className="w-full">
        <span className="inline-flex items-center gap-2">{sending && <Loader2 className="size-4 animate-spin" />}{sending ? "Sending your order" : "Place order"}</span>
      </SubmitButton>
      <p className="text-[0.85rem] text-stone">We use your details only to handle this order.</p>
    </form>
  );
}
