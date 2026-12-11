// Builds public/world-110m.json: country outlines projected (Equal Earth) to SVG paths,
// keyed by ISO3 code, with the bounds of Africa. Run once; the output is committed.
//   npm i --no-save d3-geo topojson-client world-atlas@2 i18n-iso-countries
//   node scripts/build-world-map.mjs public/world-110m.json
import { readFileSync, writeFileSync } from "node:fs";
import { geoEqualEarth, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import countries from "i18n-iso-countries";
const topo = JSON.parse(readFileSync("node_modules/world-atlas/countries-110m.json", "utf8"));
const fc = feature(topo, topo.objects.countries);
fc.features = fc.features.filter((f) => f.properties.name !== "Antarctica");
const W = 960, H = 470;
const proj = geoEqualEarth().fitExtent([[2, 2], [W - 2, H - 2]], fc);
const path = geoPath(proj).digits(1);
const AF = new Set("DZA AGO BEN BWA BFA BDI CPV CMR CAF TCD COM COD COG CIV DJI EGY GNQ ERI SWZ ETH GAB GMB GHA GIN GNB KEN LSO LBR LBY MDG MWI MLI MRT MUS MAR MOZ NAM NER NGA RWA STP SEN SYC SLE SOM ZAF SSD SDN TZA TGO TUN UGA ZMB ZWE ESH".split(" "));
const out = [];
let ab = [[Infinity, Infinity], [-Infinity, -Infinity]];
const special = { "Kosovo": "XKX", "N. Cyprus": null, "Somaliland": null };
for (const f of fc.features) {
  let iso3 = f.id ? countries.numericToAlpha3(f.id) : null;
  if (f.properties.name in special) iso3 = special[f.properties.name];
  const d = path(f);
  if (!d) continue;
  const af = AF.has(iso3) || f.properties.name === "Somaliland";
  if (af) { const [[a, b], [c, e]] = path.bounds(f); ab = [[Math.min(ab[0][0], a), Math.min(ab[0][1], b)], [Math.max(ab[1][0], c), Math.max(ab[1][1], e)]]; }
  out.push(af ? { id: iso3 ?? "", n: f.properties.name, a: 1, d } : { id: iso3 ?? "", n: f.properties.name, d });
}
writeFileSync(process.argv[2], JSON.stringify({ w: W, h: H, src: "Natural Earth 1:110m (public domain), via world-atlas", africa: ab.flat().map((v) => Math.round(v)), c: out }));
console.log(out.length, "countries");
