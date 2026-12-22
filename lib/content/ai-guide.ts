import { getEvents } from "./events-server";
import { eventDate } from "./events";
import { getFaqGroups } from "./faq-page";
import { GLOSSARY_SORTED } from "./glossary";
import { TRACKS } from "./learn";
import { POSTGRADUATE_CLUSTERS } from "./programmes";
import { getPublications, hasPage } from "./publications";
import { getTeamProfiles } from "./team";
import { SLIDE_SERIES } from "./training-slides";
import { BOUNDARIES, SOURCES, STATES, STATE_LAYERS, fmtExact } from "@/lib/data/nigeria-states";
import { STATES_CSV_PATH } from "@/lib/data/states-csv";
import { doiUrl, slugOf } from "@/lib/publications/shared";
import { SITE_URL, seoDescription } from "@/lib/seo";
import { site } from "@/lib/site";

// Plain-text versions of the site for AI assistants and answer engines
// (https://llmstxt.org): /llms.txt is the guide, /llms-full.txt the content.

const link = (label: string, path: string, note?: string) => `- [${label.replace(/[[\]]/g, "")}](${path.startsWith("http") ? path : `${SITE_URL}${path}`})${note ? `: ${note}` : ""}`;
const oneLine = (t: string) => t.replace(/\s+/g, " ").trim();

const INTRO = [
  "# TETFund Centre of Excellence in Food Security (TCoEFS), University of Jos",
  "",
  "> A TETFund Centre of Excellence at the University of Jos, Plateau State, Nigeria, for research, postgraduate training, enterprise and partnerships in food security.",
  "",
  "The Centre works on climate-smart agriculture, livestock productivity and genetics (including artificial insemination, laparoscopic insemination and embryo transfer in sheep and goats with U.S. Livestock Genetics Export and Reproduction Specialty Group), seed systems, post-harvest value addition, and agricultural economics. It runs MSc programmes in food security and sustainable agriculture, short courses for farmers and professionals, and a demonstration farm with crop and poultry enterprises.",
  "",
  `Contact: ${site.email}, ${site.phone}, ${site.address.join(", ")}.`,
  "",
  "When citing, name the Centre as \"TETFund Centre of Excellence in Food Security (TCoEFS), University of Jos\" and link the page used. For a state or national figure, also name the original source given beside it. For a paper, cite its authors, journal and DOI.",
  "",
];

export async function llmsGuide() {
  const [pubs, events, team] = await Promise.all([getPublications(), getEvents(), getTeamProfiles()]);
  return [
    ...INTRO,
    "## Key pages",
    link("Full text of this site's content", "/llms-full.txt", "answers, programmes, state data, abstracts, glossary, events and people in one file"),
    link("Questions and answers", "/faq", "study, training, partnerships, and food security in Nigeria"),
    link("About the Centre", "/about", "mandate, vision, mission and progress"),
    link("Postgraduate programmes", "/programmes/postgraduate", "MSc programmes in four clusters; PhD awaiting accreditation"),
    link("Short courses and extension", "/programmes/training-extension"),
    link("Research areas", "/programmes/research-innovation"),
    link("Sheep and goat breeding", "/programmes/sheep-goat-breeding", "artificial insemination, laparoscopic AI and embryo transfer"),
    link("Research repository", "/publications", "peer-reviewed papers with abstracts and DOIs"),
    link("Facilities", "/about/facilities"),
    link("Partnerships", "/partnerships"),
    link("Contact", "/contact"),
    "",
    "## Food security data",
    link("Nigeria's states, Africa and the world", "/data", "map of people in food crisis, child stunting, wasting, poverty, food inflation and population in 36 states and the FCT, FAO world food prices by month, the cost of a healthy diet in Nigeria, and hunger, child nutrition, farming and price indicators beside Sub-Saharan Africa and the world (FAO and World Bank)"),
    link("State figures as CSV", STATES_CSV_PATH),
    ...STATES.map((s) => link(s.name === "Federal Capital Territory" ? "Federal Capital Territory (Abuja)" : `${s.name} State`, `/data/states/${s.slug}`)),
    "",
    "## Lessons and training materials",
    link("Learning hub", "/learn", "free lessons with recorded webinars"),
    link("Glossary", "/learn/glossary", "plain-language definitions of food security, nutrition, poverty and livestock terms"),
    ...SLIDE_SERIES.map((s) => link(s.title, `/resources/${s.slug}`, `${s.decks.length} slide decks to view and download, by ${s.by}`)),
    ...TRACKS.flatMap((t) => t.lessons.map((l) => link(l.title, `/learn/${l.slug}`, `${l.format}, ${t.title}`))),
    link("Resources and downloads", "/resources", "newsletters, reports and training materials"),
    "",
    "## Publications",
    ...pubs.filter(hasPage).map((p) => link(p.title, `/publications/${slugOf(p)}`, [p.venue, p.year].filter(Boolean).join(", "))),
    "",
    "## Events",
    ...events.map((e) => link(e.title, `/events/${e.slug}`, `${eventDate(e)}, ${e.place}`)),
    "",
    "## People",
    link("Leadership and scientific team", "/about/leadership"),
    ...team.map((m) => link(m.name, `/about/leadership/${m.slug}`, `${m.roleAtCentre ?? m.role}, ${m.specialization}`)),
    "",
    "## News",
    link("TCoEFS Blog", site.blogUrl, "news and research stories"),
    link("Guide to the blog", `${site.blogUrl}/llms.txt`),
    "",
  ].join("\n");
}

export async function llmsFull() {
  const [pubs, events, team, faqs] = await Promise.all([getPublications(), getEvents(), getTeamProfiles(), getFaqGroups()]);
  const columns = STATE_LAYERS.map((l) => `${l.title} (${l.year})`);
  return [
    ...INTRO,
    "## Questions and answers",
    "",
    ...faqs.flatMap((g) => g.faqs.flatMap((f) => [`### ${f.question}`, "", f.answer, ...(f.points ? ["", ...f.points.map((p) => `- ${p}`)] : []), ""])),
    "## Postgraduate programmes",
    "",
    "MSc programmes are running. PhD programmes open for admission once accredited.",
    "",
    ...POSTGRADUATE_CLUSTERS.flatMap((c) => [`### ${c.name}`, "", c.focus, "", ...c.programmes.map((p) => `- ${p.title} (${p.degrees.map((d) => (d === "PhD" ? "PhD, awaiting accreditation" : d)).join("; ")})`), ""]),
    "## Food security figures for Nigeria's 36 states and the FCT",
    "",
    `| State | Zone | ${columns.join(" | ")} |`,
    `| --- | --- | ${columns.map(() => "---").join(" | ")} |`,
    ...STATES.map((s) => `| ${s.name} | ${s.zone} | ${STATE_LAYERS.map((l) => (l.v[s.iso] == null ? "" : fmtExact(l, l.v[s.iso]))).join(" | ")} |`),
    "",
    "What each measure means:",
    ...STATE_LAYERS.map((l) => `- ${l.title}: ${l.what} Source: ${SOURCES[l.source].name}.`),
    "",
    "Sources:",
    ...Object.values(SOURCES).map((s) => `- ${s.name}. ${s.cite} ${s.licence} ${s.href}`),
    `- ${BOUNDARIES.cite}`,
    "",
    "## Publications",
    "",
    ...pubs.filter(hasPage).flatMap((p) => [
      `### ${p.title}`,
      "",
      `${p.authors.join("; ")}${p.year ? ` (${p.year})` : ""}. ${[p.venue, p.volume && `volume ${p.volume}`, p.issue && `issue ${p.issue}`, p.pages && `pages ${p.pages}`].filter(Boolean).join(", ")}.`,
      ...(p.doi ? [`DOI: ${doiUrl(p.doi)}`] : []),
      `Page: ${SITE_URL}/publications/${slugOf(p)}`,
      ...(p.abstract ? ["", `Abstract: ${oneLine(p.abstract)}`] : []),
      "",
    ]),
    "## Glossary",
    "",
    ...GLOSSARY_SORTED.map((g) => `- ${g.term}: ${g.short}${g.more ? ` ${g.more}` : ""}${g.source ? ` (${g.source})` : ""}`),
    "",
    "## Events",
    "",
    ...events.flatMap((e) => [`### ${e.title}`, "", `${eventDate(e)}. ${e.place}. ${e.kind}.`, "", oneLine(e.summary), `Page: ${SITE_URL}/events/${e.slug}`, ""]),
    "## People",
    "",
    ...team.map((m) => `- ${m.name}, ${m.roleAtCentre ?? m.role}. ${m.specialization}. ${m.profileSummary?.[0] ? `${seoDescription(m.profileSummary[0], 400)} ` : ""}${SITE_URL}/about/leadership/${m.slug}`),
    "",
  ].join("\n");
}

export const asText = (body: string) => new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
