/** Types and formatting shared by the server data loader and client charts (no data here). */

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

export type Indicator = IndicatorDef & {
  source: string;
  series: Partial<Record<AreaKey, Point[]>>;
  live: boolean;
};

export const latest = (pts?: Point[]) => (pts && pts.length ? pts[pts.length - 1] : undefined);

export function formatValue(v: number, f: Format): string {
  if (f === "kg") return Math.round(v).toLocaleString("en-GB");
  return v.toLocaleString("en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export const suffix = (f: Format) => (f === "pct" ? "%" : "");
