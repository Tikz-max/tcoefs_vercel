/** Types and formatting shared by the server data loader and client charts (no data here). */

export type AreaKey = "NGA" | "SSF" | "WLD";
export type Point = [year: number, value: number];
export type Format = "pct" | "index" | "kg";

/**
 * Nigeria leads in blue; Sub-Saharan Africa in amber; the world is a grey,
 * dashed reference line, as on the World Bank's own charts. `ink` is the
 * darker shade used where the colour sets text.
 */
export const AREAS: { key: AreaKey; name: string; code: string; color: string; ink: string; dash?: string }[] = [
  { key: "NGA", name: "Nigeria", code: "NG", color: "#1a5fa8", ink: "#1a5fa8" },
  { key: "SSF", name: "Sub-Saharan Africa", code: "ZG", color: "#c26b00", ink: "#9a5400" },
  { key: "WLD", name: "World", code: "1W", color: "#7a838c", ink: "#5c656d", dash: "5 4" },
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

export type Indicator = IndicatorDef & {
  /** The World Bank's own name for the indicator, unit included */
  name: string;
  /** Short source, e.g. "FAO, via the World Bank" */
  source: string;
  /** Full source organisation, as the World Bank credits it */
  sourceOrg: string;
  /** When the World Bank last updated the series (YYYY-MM-DD) */
  updated: string;
  series: Partial<Record<AreaKey, Point[]>>;
  live: boolean;
  /** The World Bank's metadata: definition, aggregation method and so on */
  meta: IndicatorMeta;
};

export type IndicatorMeta = {
  definition: string;
  aggregation: string;
  relevance: string;
  limitations: string;
  periodicity: string;
};

/** Latest value for each country: [ISO3 code, year, value] */
export type MapData = { updated: string; v: [string, number, number][] };

/** Every year from `from` to `to` inclusive */
export const clip = (pts: Point[] | undefined, from: number, to: number) => (pts ?? []).filter((p) => p[0] >= from && p[0] <= to);

export const latest = (pts?: Point[]) => (pts && pts.length ? pts[pts.length - 1] : undefined);

export function formatValue(v: number, f: Format): string {
  if (f === "kg") return Math.round(v).toLocaleString("en-GB");
  return v.toLocaleString("en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export const suffix = (f: Format) => (f === "pct" ? "%" : "");

export const anchor = (id: string) => id.toLowerCase().replace(/\./g, "-");

export const wbUrl = (id: string) => `https://data.worldbank.org/indicator/${id}?locations=NG-ZG-1W`;

/** The full Nigeria series as the World Bank's own download */
export const wbDownload = (id: string, kind: "csv" | "excel") => `https://api.worldbank.org/v2/en/country/NGA/indicator/${id}?downloadformat=${kind}`;

export function longDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
