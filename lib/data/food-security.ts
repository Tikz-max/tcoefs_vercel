import snapshot from "./food-security-snapshot.json";
import metadata from "./food-security-meta.json";

/**
 * Food security indicators for Nigeria, Sub-Saharan Africa and the world,
 * from the World Bank's open data service (which republishes FAO, ILO and
 * national-accounts figures). Fetched at most once a day; if the service is
 * unreachable the page falls back to the snapshot saved in the repository,
 * so it never renders empty.
 */

import type { AreaKey, IndicatorDef, Indicator, IndicatorMeta, MapData, Point } from "./food-format";
import mapSnapshot from "./food-security-map.json";
export * from "./food-format";

export const INDICATORS: IndicatorDef[] = [
  {
    id: "SN.ITK.DEFC.ZS",
    title: "Undernourishment",
    theme: "hunger",
    what: "Share of the population whose usual food intake does not provide enough energy for a normal, active life.",
    unit: "% of population",
    format: "pct",
    lowerIsBetter: true,
    note: "FAO estimates this as a three-year average.",
  },
  {
    id: "SN.ITK.MSFI.ZS",
    title: "Moderate or severe food insecurity",
    theme: "hunger",
    what: "Share of people who, at times in the year, were uncertain of getting food or had to skip meals or eat less.",
    unit: "% of population",
    format: "pct",
    lowerIsBetter: true,
    note: "Measured with FAO's Food Insecurity Experience Scale; a three-year average.",
  },
  {
    id: "SN.ITK.SVFI.ZS",
    title: "Severe food insecurity",
    theme: "hunger",
    what: "Share of people who ran out of food and, at the worst, went a day or more without eating.",
    unit: "% of population",
    format: "pct",
    lowerIsBetter: true,
    note: "Measured with FAO's Food Insecurity Experience Scale; a three-year average.",
  },
  {
    id: "CoHD_headcount",
    db: "fpn",
    title: "Cannot afford a healthy diet",
    theme: "hunger",
    what: "Share of people whose income, once basic needs other than food are met, is less than the cost of the cheapest healthy diet.",
    unit: "% of population",
    format: "pct",
    lowerIsBetter: true,
    note: "Estimated by FAO and the World Bank.",
  },
  {
    id: "SH.STA.STNT.ME.ZS",
    title: "Stunting",
    theme: "nutrition",
    what: "Share of children under five who are too short for their age, a sign of long-term undernutrition.",
    unit: "% of children under 5",
    format: "pct",
    lowerIsBetter: true,
    note: "Modelled estimate by UNICEF, WHO and the World Bank, so it differs a little from the survey figures used for the states.",
  },
  {
    id: "SH.STA.WAST.ZS",
    title: "Wasting",
    theme: "nutrition",
    what: "Share of children under five who are too thin for their height, a sign of recent or severe undernutrition.",
    unit: "% of children under 5",
    format: "pct",
    lowerIsBetter: true,
    note: "Nigeria's figures come from surveys, so there are gaps between years.",
  },
  {
    id: "SH.ANM.ALLW.ZS",
    title: "Anaemia in women",
    theme: "nutrition",
    what: "Share of women aged 15 to 49 whose blood has too little haemoglobin, often for want of iron in the diet.",
    unit: "% of women aged 15 to 49",
    format: "pct",
    lowerIsBetter: true,
  },
  {
    id: "SH.DYN.MORT",
    title: "Deaths before age five",
    theme: "nutrition",
    what: "Children who die before their fifth birthday, for every 1,000 born alive. Undernutrition is a major underlying cause.",
    unit: "per 1,000 live births",
    format: "dec",
    lowerIsBetter: true,
  },
  {
    id: "AG.PRD.FOOD.XD",
    title: "Food production",
    theme: "farming",
    what: "Food crops and livestock produced, compared with the 2014 to 2016 average (100).",
    unit: "index, 2014–2016 = 100",
    format: "index",
  },
  {
    id: "AG.YLD.CREL.KG",
    title: "Cereal yield",
    theme: "farming",
    what: "Grain harvested per hectare of land under cereals such as maize, rice, sorghum and millet.",
    unit: "kg per hectare",
    format: "kg",
  },
  {
    id: "AG.PRD.LVSK.XD",
    title: "Livestock production",
    theme: "farming",
    what: "Meat, milk, eggs and other animal products, compared with the 2014 to 2016 average (100).",
    unit: "index, 2014–2016 = 100",
    format: "index",
  },
  {
    id: "AG.CON.FERT.ZS",
    title: "Fertiliser use",
    theme: "farming",
    what: "Plant nutrients (nitrogen, phosphate and potash) applied for each hectare of arable land.",
    unit: "kg per hectare of arable land",
    format: "dec",
  },
  {
    id: "NV.AGR.EMPL.KD",
    title: "Farm output per worker",
    theme: "farming",
    what: "Value added in a year by each person working in agriculture, forestry or fishing, with the effect of inflation removed.",
    unit: "constant 2015 US dollars",
    format: "kg",
  },
  {
    id: "NV.AGR.TOTL.ZS",
    title: "Agriculture's share of the economy",
    theme: "economy",
    what: "Value added by agriculture, forestry and fishing as a share of gross domestic product.",
    unit: "% of GDP",
    format: "pct",
  },
  {
    id: "SL.AGR.EMPL.ZS",
    title: "Jobs in agriculture",
    theme: "economy",
    what: "Share of all employed people who work in agriculture, forestry or fishing.",
    unit: "% of employment",
    format: "pct",
    note: "Modelled estimate from the International Labour Organization.",
  },
  {
    id: "FP.CPI.TOTL.ZG",
    title: "Inflation, all prices",
    theme: "economy",
    what: "How much consumer prices rose on average over the year, food and everything else together.",
    unit: "% a year",
    format: "pct",
    lowerIsBetter: true,
  },
  {
    id: "TM.VAL.FOOD.ZS.UN",
    title: "Food in imports",
    theme: "economy",
    what: "Food as a share of all the goods the country buys from abroad.",
    unit: "% of goods imports",
    format: "pct",
  },
];

type SnapshotEntry = { name: string; source: string; lastUpdated: string; series: Partial<Record<AreaKey, Point[]>> };
const SNAP = snapshot as unknown as Record<string, SnapshotEntry>;
const META = metadata as Record<string, IndicatorMeta>;
const MAP = mapSnapshot as unknown as Record<string, MapData>;
const EMPTY_META: IndicatorMeta = { definition: "", aggregation: "", relevance: "", limitations: "", periodicity: "" };

/** Source organisation as the World Bank credits it. */
function sourceOrg(id: string, raw: string): string {
  if (id.startsWith("CoHD")) return "Food and Agriculture Organization of the United Nations (FAO) and World Bank";
  if (/UNICEF|Child Malnutrition|Inter-agency/i.test(raw)) return /mortality/i.test(raw) ? "UN Inter-agency Group for Child Mortality Estimation" : "UNICEF, WHO and World Bank, Joint Child Malnutrition Estimates";
  if (/World Health Organization|WHO/.test(raw)) return "World Health Organization (WHO)";
  if (id === "FP.CPI.TOTL.ZG") return "International Monetary Fund, International Financial Statistics";
  if (id === "NV.AGR.EMPL.KD") return "World Bank national accounts data and International Labour Organization";
  if (id === "TM.VAL.FOOD.ZS.UN") return "World Bank staff estimates from UN Comtrade data";
  if (/FAO|Food and Agriculture/i.test(raw)) return "Food and Agriculture Organization of the United Nations (FAO)";
  if (/ILO|International Labour/i.test(raw)) return "International Labour Organization (ILO), ILO Modelled Estimates database";
  if (id === "NV.AGR.TOTL.ZS") return "World Bank national accounts data, and OECD National Accounts data files";
  return "World Bank";
}

/** Short, human source name from the World Bank's source field. */
function sourceName(id: string, raw: string): string {
  if (id.startsWith("CoHD")) return "FAO and World Bank";
  if (/UNICEF|Child Malnutrition|Inter-agency/i.test(raw)) return /mortality/i.test(raw) ? "UN Inter-agency Group, via the World Bank" : "UNICEF, WHO and World Bank";
  if (/World Health Organization|WHO/.test(raw)) return "WHO, via the World Bank";
  if (id === "FP.CPI.TOTL.ZG") return "IMF, via the World Bank";
  if (id === "NV.AGR.EMPL.KD") return "World Bank and ILO";
  if (id === "TM.VAL.FOOD.ZS.UN") return "UN Comtrade, via the World Bank";
  if (/FAO|Food and Agriculture/i.test(raw)) return "FAO, via the World Bank";
  if (/ILO|International Labour/i.test(raw)) return "ILO, via the World Bank";
  if (id === "NV.AGR.TOTL.ZS") return "World Bank national accounts data";
  return "World Bank";
}

type Live = Record<string, { series: Partial<Record<AreaKey, Point[]>>; updated?: string }>;
const KEYS: AreaKey[] = ["NGA", "SSF", "WLD"];

function add(out: Live, id: string, area: string, year: number, value: number | null, updated?: string) {
  if (value == null || !KEYS.includes(area as AreaKey)) return;
  const e = (out[id] ??= { series: {}, updated });
  (e.series[area as AreaKey] ??= []).push([year, Math.round(value * 100) / 100]);
}

const get = (url: string) => fetch(url, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(12000) });

/** Several World Development Indicators in one request, to spare their service. */
async function fetchWdi(ids: string[]): Promise<Live> {
  const out: Live = {};
  try {
    const year = new Date().getFullYear();
    const res = await get(`https://api.worldbank.org/v2/country/NGA;SSF;WLD/indicator/${ids.join(";")}?source=2&format=json&date=1960:${year}&per_page=5000`);
    if (!res.ok) return out;
    const json = (await res.json()) as [{ lastupdated?: string } | undefined, { indicator: { id: string }; countryiso3code: string; date: string; value: number | null }[] | null];
    for (const r of json?.[1] ?? []) add(out, r.indicator.id, r.countryiso3code, Number(r.date), r.value, json[0]?.lastupdated);
  } catch {
    /* the saved copy stands in */
  }
  return out;
}

type FpnRow = { variable: { concept: string; id: string }[]; value: number | null };
const fpnKey = (r: FpnRow, concept: string) => r.variable.find((v) => v.concept === concept)?.id ?? "";

/** One series from the World Bank's Food Prices for Nutrition database. */
async function fetchFpn(id: string): Promise<Live> {
  const out: Live = {};
  try {
    await Promise.all(
      KEYS.map(async (area) => {
        const res = await get(`https://api.worldbank.org/v2/sources/88/country/${area}/series/${id}/time/all/data?format=json&per_page=1000`);
        if (!res.ok) return;
        const json = (await res.json()) as { lastupdated?: string; source?: { data?: FpnRow[] } };
        const rows = json.source?.data ?? [];
        const edition = rows.filter((r) => r.value != null).map((r) => fpnKey(r, "Classification")).sort().pop();
        for (const r of rows) if (fpnKey(r, "Classification") === edition) add(out, id, area, Number(fpnKey(r, "Time").slice(2)), r.value, json.lastupdated);
      }),
    );
  } catch {
    /* the saved copy stands in */
  }
  return out;
}

export async function getFoodSecurity(): Promise<Indicator[]> {
  const wdi = INDICATORS.filter((d) => !d.db).map((d) => d.id);
  const half = Math.ceil(wdi.length / 2);
  const live: Live = Object.assign({}, ...(await Promise.all([fetchWdi(wdi.slice(0, half)), fetchWdi(wdi.slice(half)), fetchFpn("CoHD_headcount")])));
  return INDICATORS.map((def) => {
    const snap = SNAP[def.id];
    const got = live[def.id]?.series.NGA?.length ? live[def.id] : null;
    for (const k of KEYS) got?.series[k]?.sort((a, b) => a[0] - b[0]);
    return {
      ...def,
      name: snap?.name ?? def.title,
      source: sourceName(def.id, snap?.source ?? ""),
      sourceOrg: sourceOrg(def.id, snap?.source ?? ""),
      updated: got?.updated ?? snap?.lastUpdated ?? "",
      series: got?.series ?? snap?.series ?? {},
      live: !!got,
      meta: META[def.id] ?? EMPTY_META,
    };
  });
}

/** What the cheapest healthy diet costs one person for a day in Nigeria, in naira. */
export async function getDietCost(): Promise<{ points: Point[]; updated: string }> {
  const id = "CoHD_LCU";
  const got = (await fetchFpn(id))[id];
  const points = got?.series.NGA?.sort((a, b) => a[0] - b[0]);
  return points?.length ? { points, updated: got.updated ?? "" } : { points: SNAP[id]?.series.NGA ?? [], updated: SNAP[id]?.lastUpdated ?? "" };
}

/**
 * The most recent value for every country, for the map. Regional and income
 * aggregates come back too; the map simply has no shape for them. Falls back
 * to the saved copy.
 */
export async function getFoodMap(id: string): Promise<MapData | null> {
  const def = INDICATORS.find((d) => d.id === id);
  if (!def) return null;
  if (def.db === "fpn") return fpnMap(id);
  try {
    const res = await fetch(`https://api.worldbank.org/v2/country/all/indicator/${id}?format=json&mrnev=1&per_page=400`, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(String(res.status));
    const json = (await res.json()) as [{ lastupdated?: string } | undefined, { countryiso3code: string; date: string; value: number | null }[] | null];
    const rows = json?.[1];
    if (!Array.isArray(rows) || rows.length < 50) throw new Error("empty");
    return {
      updated: json?.[0]?.lastupdated ?? MAP[id]?.updated ?? "",
      v: rows.filter((r) => r.value != null && r.countryiso3code).map((r) => [r.countryiso3code, Number(r.date), Math.round(r.value! * 100) / 100]),
    };
  } catch {
    return MAP[id] ?? null;
  }
}

async function fpnMap(id: string): Promise<MapData | null> {
  const year = (await getFoodSecurity()).find((i) => i.id === id)?.series.NGA?.at(-1)?.[0];
  try {
    const res = await get(`https://api.worldbank.org/v2/sources/88/country/all/series/${id}/time/YR${year}/data?format=json&per_page=1000`);
    if (!res.ok || !year) throw new Error(String(res.status));
    const json = (await res.json()) as { lastupdated?: string; source?: { data?: FpnRow[] } };
    const rows = (json.source?.data ?? []).filter((r) => r.value != null);
    if (rows.length < 50) throw new Error("empty");
    return { updated: json.lastupdated ?? "", v: rows.map((r) => [fpnKey(r, "Country"), year, r.value!]) };
  } catch {
    return MAP[id] ?? null;
  }
}
