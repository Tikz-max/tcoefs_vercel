// Refreshes the saved copy of the food security figures the site falls back on
// when the World Bank's data service cannot be reached.
//   node scripts/refresh-food-data.mjs
// Writes lib/data/food-security-snapshot.json (series for Nigeria, Sub-Saharan
// Africa and the world), food-security-meta.json (definitions) and
// food-security-map.json (the latest value for every country).
import { writeFileSync } from "node:fs";

const IDS = ["SN.ITK.DEFC.ZS", "SN.ITK.MSFI.ZS", "SN.ITK.SVFI.ZS", "SH.STA.STNT.ME.ZS", "SH.STA.WAST.ZS", "SH.ANM.ALLW.ZS", "SH.DYN.MORT", "AG.PRD.FOOD.XD", "AG.YLD.CREL.KG", "AG.PRD.LVSK.XD", "AG.CON.FERT.ZS", "NV.AGR.EMPL.KD", "NV.AGR.TOTL.ZS", "SL.AGR.EMPL.ZS", "FP.CPI.TOTL.ZG", "TM.VAL.FOOD.ZS.UN"];
const API = "https://api.worldbank.org/v2";
const get = async (url, tries = 4) => {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(60000) });
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      return await res.json();
    } catch (err) {
      if (i >= tries) throw err;
      await new Promise((r) => setTimeout(r, 2000 * i));
    }
  }
};
const round = (v) => Math.round(v * 100) / 100;
const year = new Date().getFullYear();

const list = await get(`${API}/country?format=json&per_page=400`);
const real = new Set(list[1].filter((c) => c.region.value !== "Aggregates").map((c) => c.id));

const snapshot = {}, meta = {}, map = {};
for (const id of IDS) {
  const [head, rows] = await get(`${API}/country/NGA;SSF;WLD/indicator/${id}?format=json&date=1960:${year}&per_page=1000`);
  const series = {};
  for (const r of rows ?? []) if (r.value != null) (series[r.countryiso3code] ??= []).push([Number(r.date), round(r.value)]);
  for (const k in series) series[k].sort((a, b) => a[0] - b[0]);
  const info = (await get(`${API}/indicator/${id}?format=json`))[1][0];
  snapshot[id] = { name: info.name, source: info.sourceOrganization, lastUpdated: head.lastupdated, series };

  const m = await get(`${API}/sources/2/series/${id}/metadata?format=json`);
  const kv = Object.fromEntries(m.source[0].concept[0].variable[0].metatype.map((x) => [x.id, x.value]));
  meta[id] = {
    definition: kv.Longdefinition ?? info.sourceNote ?? "",
    aggregation: kv.Aggregationmethod ?? "",
    relevance: kv.Developmentrelevance ?? "",
    limitations: kv.Limitationsandexceptions ?? "",
    periodicity: kv.Periodicity ?? "",
  };

  const [mh, mrows] = await get(`${API}/country/all/indicator/${id}?format=json&mrnev=1&per_page=400`);
  map[id] = { updated: mh.lastupdated, v: (mrows ?? []).filter((r) => real.has(r.countryiso3code) && r.value != null).map((r) => [r.countryiso3code, Number(r.date), round(r.value)]) };
  console.log(id, Object.keys(series).map((k) => `${k} ${series[k].length}`).join(", "), `map ${map[id].v.length}`);
}

// The cost of a healthy diet, from the Food Prices for Nutrition database.
const key = (r, c) => r.variable.find((v) => v.concept === c).id;
for (const [id, areas] of [["CoHD_headcount", ["NGA", "SSF", "WLD"]], ["CoHD_LCU", ["NGA"]]]) {
  const series = {};
  let updated = "", edition = "";
  for (const a of areas) {
    const j = await get(`${API}/sources/88/country/${a}/series/${id}/time/all/data?format=json&per_page=1000`);
    const rows = j.source.data.filter((r) => r.value != null);
    updated = j.lastupdated;
    edition = rows.map((r) => key(r, "Classification")).sort().pop();
    series[a] = rows.filter((r) => key(r, "Classification") === edition).map((r) => [Number(key(r, "Time").slice(2)), round(r.value)]).sort((x, y) => x[0] - y[0]);
  }
  const m = await get(`${API}/sources/88/series/${id}/metadata?format=json`);
  const kv = Object.fromEntries(m.source[0].concept[0].variable[0].metatype.map((x) => [x.id, x.value]));
  snapshot[id] = { name: id === "CoHD_headcount" ? "Percent of the population who cannot afford a healthy diet" : kv.IndicatorName, source: "FAO and World Bank", lastUpdated: updated, series };
  if (id === "CoHD_headcount") {
    meta[id] = { definition: "", aggregation: "", relevance: "", limitations: "", periodicity: "Annual" };
    const y = series.NGA.at(-1)[0];
    const j = await get(`${API}/sources/88/country/all/series/${id}/time/YR${y}/data?format=json&per_page=1000`);
    const iso = new Set(list[1].filter((c) => c.region.value !== "Aggregates").map((c) => c.id));
    map[id] = { updated, v: j.source.data.filter((r) => r.value != null && iso.has(key(r, "Country"))).map((r) => [key(r, "Country"), y, round(r.value)]) };
  }
  console.log(id, series.NGA.length, "years");
}

// FAO's monthly Food Price Index.
const csv = await (await fetch("https://www.fao.org/media/docs/worldfoodsituationlibraries/wfs-library/food_price_indices_data.csv")).text();
const lines = csv.split(/\r?\n/).map((l) => l.split(","));
const head = lines.find((l) => l[0].trim() === "Date").map((c) => c.trim());
const at = ["Food Price Index", "Cereals", "Oils", "Meat", "Dairy", "Sugar"].map((c) => head.indexOf(c));
const months = lines.filter((l) => /^\d{4}-\d{2}$/.test(l[0])).map((l) => [l[0], ...at.map((i) => Number(l[i]))]);
if (months.length < 300) throw new Error("FAO price file looks wrong");
writeFileSync("lib/data/food-prices-snapshot.json", JSON.stringify(months));

writeFileSync("lib/data/food-security-snapshot.json", JSON.stringify(snapshot));
writeFileSync("lib/data/food-security-meta.json", JSON.stringify(meta, null, 1) + "\n");
writeFileSync("lib/data/food-security-map.json", JSON.stringify(map));
