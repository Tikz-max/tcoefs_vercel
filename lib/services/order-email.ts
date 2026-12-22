import { naira, type Order } from "@/lib/content/shop";
import { site } from "@/lib/site";

export type PlacedOrder = { order_no: string; product_name: string; unit: string; quantity: number; total_naira: number | null };

/**
 * Tells the Centre about a new order, through Resend. Needs RESEND_API_KEY and
 * ORDER_EMAIL_FROM (an address on a domain verified in Resend); sends to
 * ORDER_EMAIL_TO, or the Centre's address. Without them the order is still in
 * Admin > Orders. Never throws.
 */
export async function emailOrder(placed: PlacedOrder, order: Order) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.ORDER_EMAIL_FROM;
  if (!key || !from) {
    console.warn(`Order ${placed.order_no} saved; no email sent (RESEND_API_KEY or ORDER_EMAIL_FROM is not set).`);
    return;
  }
  const body = [
    `Order ${placed.order_no}`,
    "",
    `Product: ${placed.product_name}`,
    `Quantity: ${placed.quantity}${placed.unit ? ` (${placed.unit})` : ""}`,
    `Total: ${placed.total_naira === null ? "price on request" : naira(placed.total_naira)}`,
    "",
    `Name: ${order.name}`,
    `Phone: ${order.phone}`,
    ...(order.email ? [`Email: ${order.email}`] : []),
    order.method === "delivery" ? `Delivery to: ${order.address}` : "Pickup from the Centre",
    ...(order.note ? ["", `Note: ${order.note}`] : []),
    "",
    "Check the stock, call the buyer, then mark the order as confirmed:",
    "https://www.tcoefs-unijos.org/admin?tab=orders",
  ].join("\n");
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: (process.env.ORDER_EMAIL_TO || site.email).split(",").map((s) => s.trim()).filter(Boolean),
        subject: `New order ${placed.order_no}: ${placed.quantity} x ${placed.product_name}`,
        text: body,
        ...(order.email ? { reply_to: order.email } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error(`Order ${placed.order_no}: email not sent (${res.status}).`);
  } catch {
    console.error(`Order ${placed.order_no}: email service could not be reached.`);
  }
}
