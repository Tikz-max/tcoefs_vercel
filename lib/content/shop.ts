// The shop: product shape, labels and order checks. No imports, so it runs in
// the browser, on the server and in tests.

export type Availability = "available" | "coming_soon" | "sold_out";

export type ProductInput = {
  slug: string;
  name: string;
  category: string;
  summary: string;
  details: string | null;
  price_naira: number | null;
  unit: string;
  photos: string[];
  availability: Availability;
  stock: number | null;
  min_quantity: number;
  delivery: boolean;
  display_order: number;
  is_published: boolean;
};
export type ProductRow = ProductInput & { id: string; updated_at?: string };

export type Product = {
  slug: string;
  name: string;
  category: string;
  summary: string;
  details: string | null;
  price: number | null;
  unit: string;
  photos: string[];
  status: Availability;
  stock: number | null;
  minQuantity: number;
  delivery: boolean;
  updated_at?: string;
};

export type OrderStatus = "new" | "confirmed" | "collected" | "cancelled";
export type OrderRow = {
  id: string;
  order_no: string;
  product_id: string | null;
  product_name: string;
  unit: string;
  unit_price_naira: number | null;
  quantity: number;
  total_naira: number | null;
  customer_name: string;
  phone: string;
  email: string | null;
  method: "pickup" | "delivery";
  address: string | null;
  note: string | null;
  status: OrderStatus;
  paid: boolean;
  admin_note: string | null;
  created_at: string;
};

export type Order = {
  slug: string;
  quantity: number;
  name: string;
  phone: string;
  email: string | null;
  method: "pickup" | "delivery";
  address: string | null;
  note: string | null;
};

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  available: "Available",
  coming_soon: "Coming soon",
  sold_out: "Sold out",
};

export const MAX_QUANTITY = 10000;

export const naira = (n: number) => `₦${n.toLocaleString("en-US")}`;

export const priceLabel = (p: { price: number | null; unit: string }) =>
  p.price === null ? "Price on request" : `${naira(p.price)}${p.unit ? ` per ${p.unit}` : ""}`;

/** What buyers see: a counted stock of zero is sold out whatever the setting. */
export const statusOf = (p: { availability: Availability; stock: number | null }): Availability =>
  p.availability === "available" && p.stock === 0 ? "sold_out" : p.availability;

export function rowToProduct(r: ProductRow): Product {
  return {
    slug: r.slug,
    name: r.name,
    category: r.category ?? "",
    summary: r.summary ?? "",
    details: r.details ?? null,
    price: r.price_naira ?? null,
    unit: r.unit ?? "",
    photos: r.photos ?? [],
    status: statusOf({ availability: r.availability, stock: r.stock ?? null }),
    stock: r.stock ?? null,
    minQuantity: r.min_quantity ?? 1,
    delivery: Boolean(r.delivery),
    updated_at: r.updated_at,
  };
}

/** "0803 437 7953", "+234 (0) 803..." -> "+2348034377953"; null when it is not a phone number. */
export function normalisePhone(value: string): string | null {
  if (!/^[\d\s()+.\-]+$/.test(value.trim())) return null;
  const international = /^\s*(\+|00)/.test(value);
  let d = value.replace(/\D/g, "").replace(/^00/, "");
  if (d.startsWith("234") && (international || d.length >= 13)) d = `234${d.slice(3).replace(/^0/, "")}`;
  else if (!international) {
    if (!/^0\d{10}$/.test(d)) return null;
    d = `234${d.slice(1)}`;
  }
  if (d.startsWith("234") ? d.length !== 13 : d.length < 8 || d.length > 15) return null;
  return `+${d}`;
}

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Checks what a buyer sent. Price and stock are checked by the database. */
export function parseOrder(body: unknown): { ok: true; order: Order } | { ok: false; error: string } {
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const no = (error: string) => ({ ok: false as const, error });
  const slug = text(b.slug, 200);
  if (!slug) return no("Please choose a product.");
  const quantity = b.quantity === "" || b.quantity == null ? NaN : Number(b.quantity);
  if (!Number.isInteger(quantity) || quantity < 1) return no("Please enter a whole number for the quantity.");
  if (quantity > MAX_QUANTITY) return no("For an order this large, please call the Centre.");
  const name = text(b.name, 120).replace(/\s+/g, " ");
  if (name.length < 2) return no("Please enter your name.");
  const phone = normalisePhone(text(b.phone, 40));
  if (!phone) return no("Please enter a phone number we can call, such as 0803 000 0000.");
  const email = text(b.email, 254).toLowerCase() || null;
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return no("Please check your email address, or leave it empty.");
  if (b.method !== "pickup" && b.method !== "delivery") return no("Please choose pickup or delivery.");
  const address = b.method === "delivery" ? text(b.address, 400) : "";
  if (b.method === "delivery" && !address) return no("Please enter the delivery address.");
  return { ok: true, order: { slug, quantity, name, phone, email, method: b.method, address: address || null, note: text(b.note, 1000) || null } };
}

/** Plain message for a refusal raised by place_order(); null if it was something else. */
export function orderError(message: string): string | null {
  const m = message.match(/SHOP_(\w+)(?: (\d+))?/);
  switch (m?.[1]) {
    case "UNAVAILABLE":
      return "Sorry, this product is no longer available.";
    case "MINIMUM":
      return `The smallest order for this product is ${m[2]}.`;
    case "STOCK":
      return `Only ${m[2]} left. Please order ${m[2]} or fewer.`;
    case "PICKUP_ONLY":
      return "This product is for pickup only.";
    case "TOO_MANY":
      return "We have received several orders from this number. Please call the Centre to add more.";
    default:
      return null;
  }
}
