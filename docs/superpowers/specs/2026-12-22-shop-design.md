# Shop: showcase with orders

**Why.** The Centre produces things to sell (broilers, greenhouse crops) but the
site gives visitors no way to buy. The shop turns that output into income
without a buyer having to know someone at the Centre.

**Goals**
- `/shop` and `/shop/<product>`: photos, price in naira, unit, and a label
  (available, coming soon, sold out). Linked from the menu and Enterprise page.
- A buyer orders one product: quantity, name, phone, pickup or delivery. They
  get an order number; the Centre gets an email.
- Staff confirm stock; the buyer then pays by transfer or at pickup.
- Admin > Products (items, prices, stock) and Admin > Orders (confirmed, paid,
  collected, cancelled).

**Not now.** Online payment, basket, customer accounts, shipping rates.
Payment comes later (Paystack or Flutterwave) once the receiving account is settled.

**Must not happen.** Invented products or prices on the public site; buyers'
details readable by the public; an order accepted for something unavailable; a
"thank you" shown for an order that was not saved.

## Approaches
1. **Built into this site (chosen).** Same admin, database and design.
2. **WooCommerce.** Needs a second, WordPress site with its own hosting,
   updates and security. Worth it only for a large catalogue with shipping
   rules, coupons and accounts.

## Calls made while building
- Price may be blank: shown as "Price on request"; staff enter the agreed total.
- Stock is optional. It falls when staff confirm an order and returns if the
  order is cancelled. Stock of 0 shows as sold out.
- "Paid" is a tick separate from the order's stage, as some buyers pay at pickup.
- Prices and availability are checked in the database, never taken from the browser.
- Email uses Resend. An order is saved even if the email fails.
