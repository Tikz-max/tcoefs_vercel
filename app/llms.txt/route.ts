import { getPublications, hasPage } from "@/lib/content/publications";
import { slugOf } from "@/lib/publications/shared";
import { SITE_URL } from "@/lib/seo";

export const revalidate = 3600;

/**
 * Plain-text guide to the site for AI assistants and answer engines
 * (the llms.txt convention): who the Centre is and where the key pages are.
 */
export async function GET() {
  const pubs = (await getPublications()).filter(hasPage);
  const lines = [
    "# TETFund Centre of Excellence in Food Security (TCoEFS), University of Jos",
    "",
    "> A TETFund Centre of Excellence at the University of Jos, Plateau State, Nigeria, for research, postgraduate training, enterprise and partnerships in food security.",
    "",
    "The Centre works on climate-smart agriculture, livestock productivity and genetics (including artificial insemination, laparoscopic insemination and embryo transfer in sheep and goats with U.S. Livestock Genetics Export and Reproduction Specialty Group), seed systems, post-harvest value addition, and agricultural economics. It runs MSc programmes in food security and sustainable agriculture, short courses for farmers and professionals, and a demonstration farm with crop and poultry enterprises.",
    "",
    "## Key pages",
    `- [About the Centre](${SITE_URL}/about): mandate, vision, mission and progress`,
    `- [Leadership and scientific team](${SITE_URL}/about/leadership)`,
    `- [Sheep and goat breeding](${SITE_URL}/programmes/sheep-goat-breeding): artificial insemination, laparoscopic AI and embryo transfer`,
    `- [Research areas](${SITE_URL}/programmes/research-innovation)`,
    `- [Research repository](${SITE_URL}/publications): peer-reviewed papers with abstracts and DOIs`,
    `- [Food security data](${SITE_URL}/data): an interactive map of child stunting, wasting, poverty, food inflation and population in Nigeria's 36 states and the FCT, with a profile page per state (for example ${SITE_URL}/data/states/plateau), and Nigeria's undernourishment, food production and farming figures beside Sub-Saharan Africa and the world (FAO and World Bank data)`,
    `- [Postgraduate programmes](${SITE_URL}/programmes/postgraduate)`,
    `- [Training and extension](${SITE_URL}/programmes/training-extension)`,
    `- [Learning hub](${SITE_URL}/learn): free lessons in four tracks (sheep and goat breeding and health; genetics and feed; post-harvest and value chains; food security data), with recorded webinars and upcoming sessions`,
    `- [Glossary](${SITE_URL}/learn/glossary): plain-language definitions of food security, nutrition, poverty and livestock terms (stunting, wasting, undernourishment, food insecurity, multidimensional poverty, food inflation)`,
    `- [Facilities](${SITE_URL}/about/facilities)`,
    `- [Partnerships](${SITE_URL}/partnerships)`,
    `- [Events](${SITE_URL}/events)`,
    `- [Contact](${SITE_URL}/contact)`,
    "",
    "## Publications",
    ...pubs.map((p) => `- [${p.title}](${SITE_URL}/publications/${slugOf(p)})${p.year ? ` (${p.year})` : ""}`),
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
