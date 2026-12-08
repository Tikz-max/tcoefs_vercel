import snapshot from "./food-security-snapshot.json";

/**
 * Food security indicators for Nigeria, Sub-Saharan Africa and the world,
 * from the World Bank's open data service (which republishes FAO, ILO and
 * national-accounts figures). Fetched at most once a day; if the service is
 * unreachable the page falls back to the snapshot saved in the repository,
 * so it never renders empty.
 */

export type AreaKey = "NGA" | "SSF" | "WLD";
export type Point = [year: number, value: number];
export type Format = "pct" | "index" | "kg";

export const AREAS: { key: AreaKey; name: string; color: string }[] = [
  { key: "NGA", name: "Nigeria", color: "#0a7a46" },
  { key: "SSF", name: "Sub-Saharan Africa", color: "#d08a1a" },
  { key: "WLD", name: "World", color: "#5b5fc7" },
];

export type IndicatorDef = {
  id: string;
  title: string;
  /** What the number means, in a sentence */
  what: string;
  unit: string;
  format: Format;
  /** true when a lower number is better */
  lowerIsBetter?: boolean;
  note?: string;
};

export const INDICATORS: IndicatorDef[] = [
  {
    id: "SN.ITK.DEFC.ZS",
    title: "Undernourishment",
    what: "Share of the population whose usual food intake does not provide enough energy for a normal, active life.",
    unit: "% of population",
    format: "pct",
    lowerIsBetter: true,
    note: "FAO estimates this as a three-year average.",
  },
  {
    id: "SN.ITK.MSFI.ZS",
    title: "Moderate or severe food insecurity",
    what: "Share of people who, at times in the year, were uncertain of getting food or had to skip meals or eat less.",
    unit: "% of population",
    format: "pct",
    lowerIsBetter: true,
    note: "Measured with FAO's Food Insecurity Experience Scale; a three-year average.",
  },
  {
    id: "SN.ITK.SVFI.ZS",
    title: "Severe food insecurity",
    what: "Share of people who ran out of food and, at the worst, went a day or more without eating.",
    unit: "% of population",
    format: "pct",
    lowerIsBetter: true,
    note: "Measured with FAO's Food Insecurity Experience Scale; a three-year average.",
  },
  {
    id: "AG.PRD.FOOD.XD",
    title: "Food production",
    what: "Food crops and livestock produced, compared with the 2014 to 2016 average (100).",
    unit: "index, 2014–2016 = 100",
    format: "index",
  },
  {
    id: "AG.YLD.CREL.KG",
    title: "Cereal yield",
    what: "Grain harvested per hectare of land under cereals such as maize, rice, sorghum and millet.",
    unit: "kg per hectare",
    format: "kg",
  },
  {
    id: "NV.AGR.TOTL.ZS",
    title: "Agriculture's share of the economy",
    what: "Value added by agriculture, forestry and fishing as a share of gross domestic product.",
    unit: "% of GDP",
    format: "pct",
  },
  {
    id: "SL.AGR.EMPL.ZS",
    title: "Jobs in agriculture",
    what: "Share of all employed people who work in agriculture, forestry or fishing.",
    unit: "% of employment",
    format: "pct",
    note: "Modelled estimate from the International Labour Organization.",
  },
];

export type Indicator = IndicatorDef & {
  source: string;
  series: Partial<Record<AreaKey, Point[]>>;
  live: boolean;
};

type SnapshotEntry = { name: string; source: string; lastUpdated: string; series: Partial<Record<AreaKey, Point[]>> };
const SNAP = snapshot as unknown as Record<string, SnapshotEntry>;

/** Short, human source name from the World Bank's source field. */
function sourceName(id: string, raw: string): string {
  if (/FAO|Food and Agriculture/i.test(raw)) return "FAO, via the World Bank";
  if (/ILO|International Labour/i.test(raw)) return "ILO, via the World Bank";
  if (id === "NV.AGR.TOTL.ZS") return "World Bank national accounts data";
  return "World Bank";
}

async function fetchSeries(id: string): Promise<Partial<Record<AreaKey, Point[]>> | null> {
  const year = new Date().getFullYear();
  const url = `https://api.worldbank.org/v2/country/NGA;SSF;WLD/indicator/${id}?format=json&date=2000:${year}&per_page=500`;
  try {
    const res = await fetch(url, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const json = (await res.json()) as [unknown, { countryiso3code: string; date: string; value: number | null }[] | null];
    const rows = json?.[1];
    if (!Array.isArray(rows) || rows.length === 0) return null;
    const out: Partial<Record<AreaKey, Point[]>> = {};
    for (const r of rows) {
      const k = r.countryiso3code as AreaKey;
      if (r.value == null || !["NGA", "SSF", "WLD"].includes(k)) continue;
      (out[k] ??= []).push([Number(r.date), Math.round(r.value * 100) / 100]);
    }
    for (const k of Object.keys(out) as AreaKey[]) out[k]!.sort((a, b) => a[0] - b[0]);
    return out.NGA?.length ? out : null;
  } catch {
    return null;
  }
}

export async function getFoodSecurity(): Promise<Indicator[]> {
  return Promise.all(
    INDICATORS.map(async (def) => {
      const snap = SNAP[def.id];
      const live = await fetchSeries(def.id);
      return {
        ...def,
        source: sourceName(def.id, snap?.source ?? ""),
        series: live ?? snap?.series ?? {},
        live: !!live,
      };
    }),
  );
}

export const latest = (pts?: Point[]) => (pts && pts.length ? pts[pts.length - 1] : undefined);

export function formatValue(v: number, f: Format): string {
  if (f === "kg") return Math.round(v).toLocaleString("en-GB");
  return v.toLocaleString("en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export const suffix = (f: Format) => (f === "pct" ? "%" : "");
