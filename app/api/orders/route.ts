import { NextResponse, after } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { orderError, parseOrder } from "@/lib/content/shop";
import { emailOrder, type PlacedOrder } from "@/lib/services/order-email";
import { SHOP_OPEN, site } from "@/lib/site";

export const runtime = "nodejs";

// Light protection against repeated submissions from one address.
const recent = new Map<string, number[]>();
const CALL = `Please call ${site.phone} to order.`;
const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

/** Places an order. Price, stock and availability are checked in the database. */
export async function POST(request: Request) {
  if (!SHOP_OPEN) return fail("The shop is not open yet.", 404);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request.", 400);
  }
  // Honeypot field: people never fill it in, bots do.
  if (body && typeof body === "object" && "website" in body && body.website) return fail("The order could not be sent.", 400);

  const parsed = parseOrder(body);
  if (!parsed.ok) return fail(parsed.error, 400);
  const { order } = parsed;

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  if (hits.length >= 10) return fail(`Too many attempts. ${CALL}`, 429);
  recent.set(ip, [...hits, now]);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return fail(`Online ordering is not available yet. ${CALL}`, 503);

  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await db.rpc("place_order", {
    p_slug: order.slug,
    p_quantity: order.quantity,
    p_name: order.name,
    p_phone: order.phone,
    p_email: order.email,
    p_method: order.method,
    p_address: order.address,
    p_note: order.note,
  });
  if (error || !data) {
    const known = error && orderError(error.message);
    if (known) return fail(known, 409);
    console.error("place_order failed:", error?.code, error?.message);
    return fail(`Your order was not saved. Please try again, or call ${site.phone}.`, 500);
  }
  const placed = data as PlacedOrder;
  after(() => emailOrder(placed, order));
  return NextResponse.json({ ok: true, order: placed });
}
