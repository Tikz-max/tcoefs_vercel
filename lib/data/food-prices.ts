import snapshot from "./food-prices-snapshot.json";
import type { PriceRow } from "./food-format";

/**
 * FAO's Food Price Index, month by month since 1990: world prices of a basket
 * of foods against their 2014 to 2016 average (100). FAO publishes a new month
 * early in the next. Read from FAO's own file once a day; if FAO cannot be
 * reached, the copy saved in the repository stands in.
 */
const FPI_CSV = "https://www.fao.org/media/docs/worldfoodsituationlibraries/wfs-library/food_price_indices_data.csv";
const COLUMNS = ["Food Price Index", "Cereals", "Oils", "Meat", "Dairy", "Sugar"];

export function parseFpi(csv: string): PriceRow[] {
  const lines = csv.replace(/^\uFEFF/, "").split(/\r?\n/).map((l) => l.split(",").map((c) => c.trim()));
  const head = lines.find((l) => l[0] === "Date");
  const at = COLUMNS.map((c) => head?.indexOf(c) ?? -1);
  if (at.some((i) => i < 1)) return [];
  return lines
    .filter((l) => /^\d{4}-\d{2}$/.test(l[0]))
    .map((l) => [l[0], ...at.map((i) => (l[i] === "" ? NaN : Number(l[i])))] as PriceRow)
    .filter((r) => r.slice(1).every((v) => Number.isFinite(v)))
    .sort((a, b) => a[0].localeCompare(b[0]));
}

export async function getFoodPrices(): Promise<{ rows: PriceRow[]; live: boolean }> {
  try {
    const res = await fetch(FPI_CSV, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(10000) });
    const rows = res.ok ? parseFpi(await res.text()) : [];
    if (rows.length > 300) return { rows, live: true };
  } catch {
    /* the saved copy stands in */
  }
  return { rows: snapshot as unknown as PriceRow[], live: false };
}
