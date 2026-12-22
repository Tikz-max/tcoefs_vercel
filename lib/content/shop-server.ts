import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { SHOP_OPEN } from "@/lib/site";
import { rowToProduct, type Product, type ProductRow } from "@/lib/content/shop";

// Published products for the public pages. There is no built-in list: the shop
// shows only what staff have added in Admin > Products. Never throws.
// Empty while the shop is closed (SHOP_OPEN in lib/site.ts).

export const getProducts = cache(async (): Promise<Product[]> => {
  if (!SHOP_OPEN) return [];
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return [];
  try {
    const db = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (i, init) => fetch(i, { ...init, next: { revalidate: 300 } } as RequestInit) },
    });
    const { data, error } = await db.from("products").select("*").eq("is_published", true).order("display_order").order("name");
    return error || !data ? [] : (data as ProductRow[]).map(rowToProduct);
  } catch {
    return [];
  }
});

export async function getProduct(slug: string) {
  return (await getProducts()).find((p) => p.slug === slug);
}
