import { test } from "node:test";
import assert from "node:assert/strict";
import { naira, normalisePhone, orderError, parseOrder, priceLabel, rowToProduct, statusOf } from "../lib/content/shop.ts";

const good = { slug: "bird", quantity: 2, name: "Ada Obi", phone: "0803 437 7953", method: "pickup" };

test("naira amounts", () => {
  assert.equal(naira(54000), "₦54,000");
  assert.equal(priceLabel({ price: 9000, unit: "bird" }), "₦9,000 per bird");
  assert.equal(priceLabel({ price: 9000, unit: "" }), "₦9,000");
  assert.equal(priceLabel({ price: null, unit: "kg" }), "Price on request");
});

test("phone numbers are stored one way", () => {
  for (const p of ["08034377953", "0803 437 7953", "+234 803 437 7953", "2348034377953", "+234 (0) 803-437-7953", "002348034377953"])
    assert.equal(normalisePhone(p), "+2348034377953", p);
  assert.equal(normalisePhone("+44 20 7946 0958"), "+442079460958");
  for (const p of ["", "12345", "call me", "0803437", "080343779531"]) assert.equal(normalisePhone(p), null, p);
});

test("stock of zero is sold out", () => {
  assert.equal(statusOf({ availability: "available", stock: 0 }), "sold_out");
  assert.equal(statusOf({ availability: "available", stock: null }), "available");
  assert.equal(statusOf({ availability: "coming_soon", stock: 5 }), "coming_soon");
});

test("a complete order is accepted and tidied", () => {
  const r = parseOrder({ ...good, name: "  Ada\nObi ", email: " ADA@x.org " });
  assert.ok(r.ok);
  assert.equal(r.order.name, "Ada Obi");
  assert.equal(r.order.phone, "+2348034377953");
  assert.equal(r.order.email, "ada@x.org");
});

test("bad orders are refused", () => {
  const bad: object[] = [
    { quantity: 0 }, { quantity: -1 }, { quantity: 1.5 }, { quantity: "abc" }, { quantity: 10001 }, { quantity: "" },
    { name: "" }, { phone: "12" }, { email: "nope" }, { method: "drone" }, { method: "delivery", address: " " }, { slug: "" },
  ];
  for (const b of bad) assert.equal(parseOrder({ ...good, ...b }).ok, false, JSON.stringify(b));
  assert.equal(parseOrder(null).ok, false);
});

test("an address is kept only for delivery", () => {
  const r = parseOrder({ ...good, address: "12 Rayfield" });
  assert.ok(r.ok);
  assert.equal(r.order.address, null);
});

test("database refusals become plain messages", () => {
  assert.match(orderError("SHOP_STOCK 4")!, /4/);
  assert.match(orderError("SHOP_MINIMUM 5")!, /5/);
  assert.ok(orderError("SHOP_UNAVAILABLE"));
  assert.equal(orderError("connection reset"), null);
});

test("rows with missing photos are safe", () => {
  assert.deepEqual(rowToProduct({ slug: "a", name: "A", photos: null } as never).photos, []);
});
