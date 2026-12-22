import { ABOUT_FAQS, type Faq } from "./faq";
import { POSTGRADUATE_CLUSTERS } from "./programmes";
import { SHORT_COURSES } from "./learn";
import { formatValue, getFoodSecurity, latest } from "@/lib/data/food-security";
import { HOME_STATE, STATES, fmtState, layerById, median, rankOf, stateByIso } from "@/lib/data/nigeria-states";
import { site } from "@/lib/site";

// Every question on /faq. The figures are worked out from the site's own data
// files, so an answer changes when the data does.

export type FaqGroup = { id: string; title: string; faqs: Faq[] };

const about = (start: string) => {
  const f = ABOUT_FAQS.find((q) => q.question.startsWith(start));
  if (!f) throw new Error(`No question starts with "${start}"`);
  return f;
};
const full = (name: string) => (name === "Federal Capital Territory" ? "the Federal Capital Territory" : `${name} State`);

export async function getFaqGroups(): Promise<FaqGroup[]> {
  const stunting = layerById("stunting")!;
  const mpi = layerById("mpi")!;
  const under5 = layerById("under5")!;
  const ranked = (v: Record<string, number>) => Object.entries(v).sort((a, b) => b[1] - a[1]).map(([iso, n]) => ({ state: stateByIso(iso)!, n }));
  const st = ranked(stunting.v);
  const poor = ranked(mpi.v);
  const lowest = st[st.length - 1];
  const homeRank = rankOf(stunting, HOME_STATE)!;
  const home = stateByIso(HOME_STATE)!;

  const indicators = await getFoodSecurity();
  const pou = indicators.find((i) => i.id === "SN.ITK.DEFC.ZS");
  const ng = latest(pou?.series.NGA);
  const world = latest(pou?.series.WLD);

  const data: Faq[] = [
    {
      question: "What is food security?",
      answer:
        "Food security means that all people, at all times, can get enough safe and nutritious food to meet their needs and preferences for an active and healthy life. It rests on four pillars: availability, access, utilisation and stability (World Food Summit, 1996).",
      links: [{ label: "Food security glossary", href: "/learn/glossary" }],
    },
    ...(pou && ng && world
      ? [
          {
            question: "How many people in Nigeria are undernourished?",
            answer: `${formatValue(ng[1], pou.format)}% of Nigeria's population was undernourished in ${ng[0]}, against ${formatValue(world[1], pou.format)}% of the world's population in ${world[0]}. FAO estimates this as a three-year average; the figures are published by the World Bank.`,
            links: [{ label: "Nigeria beside Africa and the world", href: "/data" }],
          },
        ]
      : []),
    {
      question: "Which state in Nigeria has the most child stunting?",
      answer: `${full(st[0].state.name)} has the highest rate: ${fmtState(stunting, st[0].n)} of children under five are stunted, followed by ${full(st[1].state.name)} (${fmtState(stunting, st[1].n)}) and ${full(st[2].state.name)} (${fmtState(stunting, st[2].n)}). The lowest is ${full(lowest.state.name)}, at ${fmtState(stunting, lowest.n)}. The figures are from the Nigeria Demographic and Health Survey 2023-24.`,
      links: [{ label: "Map of all states", href: "/data#states" }],
    },
    {
      question: "What is the child stunting rate in Plateau State?",
      answer: `${fmtState(stunting, stunting.v[HOME_STATE])} of children under five in Plateau State are stunted (NDHS 2023-24). It ranks ${homeRank.rank} of ${homeRank.of} from the highest, against a median state of ${fmtState(stunting, median(Object.values(stunting.v)))}. The state is home to about ${fmtState(under5, under5.v[HOME_STATE])} children under five.`,
      links: [{ label: "Plateau State in numbers", href: `/data/states/${home.slug}` }],
    },
    {
      question: "Which Nigerian state has the most multidimensional poverty?",
      answer: `${full(poor[0].state.name)}, where ${fmtState(mpi, poor[0].n)} of people live in multidimensional poverty, followed by ${full(poor[1].state.name)} (${fmtState(mpi, poor[1].n)}). These are estimates from the Global Multidimensional Poverty Index (OPHI and UNDP), based on a 2021 survey. It is not the same measure as Nigeria's own MPI of 2022.`,
      links: [{ label: "Compare the states", href: "/data#states" }],
    },
    {
      question: "Can I download and reuse the food security data?",
      answer: `Yes. The figures for all ${STATES.length - 1} states and the FCT are free to download as a CSV file. Please cite the original source of each figure, which is named in the file and on every state page, and the Centre as compiler.`,
      links: [{ label: "Download the CSV", href: "/data/nigeria-states.csv" }],
    },
  ];

  return [
    { id: "centre", title: "About the Centre", faqs: [about("What is the TETFund"), about("What are the main"), about("How is the Centre contributing"), about("How is the Centre funded")] },
    {
      id: "study",
      title: "Postgraduate study",
      faqs: [
        {
          question: "Which postgraduate programmes does the Centre offer?",
          answer: "Master's (MSc) programmes are running, in four clusters. Admission to PhD programmes opens once they are accredited. The MSc programmes are:",
          points: POSTGRADUATE_CLUSTERS.flatMap((c) => c.programmes.filter((p) => p.degrees.includes("MSc")).map((p) => p.title)),
          links: [{ label: "Postgraduate study", href: "/programmes/postgraduate" }],
        },
        about("How can students apply"),
        {
          question: "Is the PhD in food security open for admission?",
          answer: "Not yet. PhD programmes have been developed and will open for admission once accreditation is complete.",
        },
        about("Who can participate"),
      ],
    },
    {
      id: "training",
      title: "Training and livestock",
      faqs: [
        {
          question: "What short courses does the Centre run?",
          answer: "The Centre offers, and continues to develop, practical short courses in:",
          points: SHORT_COURSES,
          links: [
            { label: "Short courses", href: "/programmes/training-extension" },
            { label: "Upcoming events", href: "/news/newsletters-events" },
          ],
        },
        about("What training opportunities"),
        {
          question: "What is the sheep and goat breeding programme?",
          answer:
            "The Centre is preparing to improve local sheep and goat flocks through laparoscopic artificial insemination and embryo transfer, with U.S. Livestock Genetics Export (USLGE), Reproduction Specialty Group (RSG) and the Plateau State Government. It has started with training and the selection of animals.",
          links: [{ label: "Sheep and goat breeding", href: "/programmes/sheep-goat-breeding" }],
        },
        {
          question: "Are there free lessons online?",
          answer: "Yes. The learning hub has free lessons on sheep and goat breeding and health, genetics and feed, post-harvest management and food security data, with recorded webinars and training slides to download.",
          links: [
            { label: "Learning hub", href: "/learn" },
            { label: "Training slides", href: "/resources/uslge-africa-2026" },
          ],
        },
      ],
    },
    { id: "data", title: "Food security in Nigeria", faqs: data },
    {
      id: "contact",
      title: "Partnerships and contact",
      faqs: [
        about("Can external organisations"),
        about("How does the Centre collaborate"),
        {
          question: "Where is the Centre and how do I contact it?",
          answer: `The Centre is at the ${site.address.join(", ")}. Email ${site.email} or call ${site.phone}.`,
          links: [{ label: "Contact and map", href: "/contact" }],
        },
      ],
    },
  ];
}
