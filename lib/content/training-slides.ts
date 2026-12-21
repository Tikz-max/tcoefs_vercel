// Slide decks from partner trainings, shown on /resources/<series slug> and
// linked from each training's event page and learning-hub lesson.
//
// Files live in public/resources/<series slug>/:
//   <deck file>.pdf            the deck to download (compressed for the web)
//   slides/<deck id>/NNN.webp  every slide at 1280 x 720, for the on-page viewer
//   thumbs/<deck id>/NNN.webp  every slide at 400 x 225, for chapters and the filmstrip
// Slide numbers below are the page numbers in the PDF (from 1).

export type SlideSession = {
  /** "Session 1", "Session 5, part 2", or a short label for a guest talk. */
  label: string;
  title: string;
  /** First and last slide of the session. */
  from: number;
  to: number;
  /** Slide used as the session's picture. */
  cover: number;
  presenter?: string;
  summary: string;
};

export type SlideDeck = {
  id: string;
  part: number;
  title: string;
  /** Date of the live session, ISO. */
  date: string;
  /** Event this deck was presented at (lib/content/events.ts). */
  event: string;
  file: string;
  /** Size of the PDF in megabytes, for the download button. */
  sizeMb: number;
  slides: number;
  cover: number;
  /** Slide for tall picture tiles, and which side of it to keep, when the cover crops badly. */
  tile?: { slide: number; position?: string };
  summary: string;
  sessions: SlideSession[];
};

export type SlideSeries = {
  slug: string;
  title: string;
  shortTitle: string;
  by: string;
  summary: string;
  decks: SlideDeck[];
};

const RSG = "Reproduction Specialty Group (RSG), for U.S. Livestock Genetics Export (USLGE)";

export const USLGE_AFRICA_2026: SlideSeries = {
  slug: "uslge-africa-2026",
  title: "Sheep and Goat Training Series: Africa 2026",
  shortTitle: "USLGE Africa 2026 training slides",
  by: RSG,
  summary:
    "The slides from the online training series that U.S. Livestock Genetics Export (USLGE) and Reproduction Specialty Group (RSG) presented for sheep and goat producers and professionals in Africa, shared with the Centre by RSG. Nine sessions cover reproduction and artificial insemination, breed selection, nutrition and grazing, ram and buck management, disease, biosecurity and parasite control.",
  decks: [
    {
      id: "part-1",
      part: 1,
      title: "Reproduction, artificial insemination and breed selection",
      date: "2026-11-02",
      event: "rsg-webinar",
      file: "uslge-africa-2026-part-1-reproduction-ai-breeds.pdf",
      sizeMb: 9.1,
      slides: 105,
      cover: 30,
      tile: { slide: 68, position: "left center" },
      summary:
        "Sessions 1 to 6: the reproductive anatomy of ewes, does, rams and bucks, artificial insemination and its protocols, laparoscopic insemination and the Splash technique, the phases of production, ram and buck management, and U.S. breeds to consider for Nigeria.",
      sessions: [
        {
          label: "Session 1",
          title: "Understanding basic reproduction in sheep and goats",
          from: 5,
          to: 21,
          cover: 6,
          presenter: "Scott Flanagan, DVM",
          summary:
            "The reproductive tracts of the ewe, doe, ram and buck compared with cattle, the cervix, oestrous cycles and gestation, breeding seasonality of breeds in Nigeria, and managing females and males for good reproductive success.",
        },
        {
          label: "Session 2",
          title: "Introduction to artificial insemination",
          from: 22,
          to: 28,
          cover: 23,
          presenter: "Scott Flanagan, DVM",
          summary:
            "Why use artificial insemination, the drugs it needs, fitting a CIDR, and sample synchronisation protocols for goats and sheep.",
        },
        {
          label: "Session 3",
          title: "Laparoscopic insemination in sheep and the Splash technique in goats",
          from: 29,
          to: 33,
          cover: 30,
          summary:
            "Laparoscopic insemination, for sheep and goats, with better results and frozen semen but specialised equipment and sedation, compared with cervical (Splash) insemination, for goats only, cheaper and simpler but with fresh semen only; and the equipment laparoscopic insemination needs.",
        },
        {
          label: "Session 4",
          title: "Understanding the phases of production",
          from: 34,
          to: 53,
          cover: 35,
          summary:
            "A ewe or doe's hierarchy of needs, body condition scoring from 1 to 5, and her goals and feeding through the nine phases from flushing to weaning, with water as the most important nutrient.",
        },
        {
          label: "Session 5, part 1",
          title: "Male management: ram and buck care",
          from: 54,
          to: 66,
          cover: 55,
          summary:
            "Managing rams and bucks through the off season, flushing and breeding, with body condition targets, health work and the effects of heat stress.",
        },
        {
          label: "Session 5, part 2",
          title: "Training rams and bucks for semen collection",
          from: 67,
          to: 83,
          cover: 68,
          summary:
            "Training males step by step for collection with an artificial vagina, collection equipment and the electroejaculator, research results, and evaluating semen and sperm cell morphology.",
        },
        {
          label: "Session 6",
          title: "Breeds of U.S. sheep and goats to consider for Nigeria",
          from: 84,
          to: 105,
          cover: 93,
          summary:
            "Meat, dairy and dual-purpose breeds of sheep and goats, importing semen and embryos, selection factors, parasite resilience, crossbreeding strategies, costs and returns, records, and common pitfalls.",
        },
      ],
    },
    {
      id: "part-2",
      part: 2,
      title: "Production, ram and buck management and grazing",
      date: "2026-12-07",
      event: "uslge-nutrition-range-management-2026",
      file: "uslge-africa-2026-part-2-production-males-grazing.pdf",
      sizeMb: 11.7,
      slides: 97,
      cover: 63,
      summary:
        "Sessions 4 and 5 as presented on 7 December, with a talk on grazing management: the phases of production, managing and training rams and bucks, and using rotational grazing to feed a flock and look after the land.",
      sessions: [
        {
          label: "Session 4",
          title: "Understanding the phases of production",
          from: 6,
          to: 25,
          cover: 7,
          summary:
            "Body condition scoring and the nutritional goals of the ewe or doe from flushing through pregnancy, lambing or kidding, lactation and weaning.",
        },
        {
          label: "Session 5, part 1",
          title: "Male management: ram and buck care",
          from: 26,
          to: 38,
          cover: 27,
          summary: "Body condition targets and care of rams and bucks in the off season, flushing and breeding phases.",
        },
        {
          label: "Talk",
          title: "Grazing management for animal performance and land stewardship",
          from: 39,
          to: 81,
          cover: 39,
          presenter: "Camren Maierle, PhD",
          summary:
            "Continuous, rotational and adaptive grazing, soil life and nutrient cycling, forage quantity and quality, working out how much forage there is and how much a flock needs, and how resting pasture helps control parasites.",
        },
        {
          label: "Session 5, part 2",
          title: "Training rams and bucks for semen collection",
          from: 82,
          to: 97,
          cover: 83,
          summary: "Step-by-step training for collection, collection equipment, research results and semen evaluation.",
        },
      ],
    },
    {
      id: "part-3",
      part: 3,
      title: "Disease, biosecurity and parasite control",
      date: "2026-12-14",
      event: "uslge-disease-parasite-training-2026",
      file: "uslge-africa-2026-part-3-disease-biosecurity-parasites.pdf",
      sizeMb: 5.6,
      slides: 132,
      cover: 6,
      summary:
        "Sessions 7 to 9: preventing and managing disease in sheep and goats, biosecurity and quarantine on the farm, and controlling internal parasites with grazing, nutrition, genetics and FAMACHA scoring.",
      sessions: [
        {
          label: "Session 7",
          title: "Disease surveillance and management",
          from: 5,
          to: 42,
          cover: 6,
          summary:
            "What disease is, the infectious agents behind PPR, CCPP, footrot, dermatophilosis and coccidiosis, preventing exposure, vaccination, trace-element deficiency and toxicity, and monitoring and diagnosis.",
        },
        {
          label: "Session 8",
          title: "Biosecurity: preventing disease outbreaks in your flock",
          from: 43,
          to: 65,
          cover: 44,
          summary:
            "The four circles of protection, communal grazing and peri-urban farms, routes of transmission, bootwash and footbath protocols, equipment and transport, bringing in new animals, and quarantine.",
        },
        {
          label: "Session 9",
          title: "Parasite control for sheep and goat flocks",
          from: 66,
          to: 132,
          cover: 67,
          presenter: "Camren Maierle, PhD",
          summary:
            "The barber's pole worm and other parasites, their life cycle on pasture, prevention through grazing, nutrition and genetics, FAMACHA scoring and when to treat, and using dewormers well.",
        },
      ],
    },
  ],
};

export const SLIDE_SERIES: SlideSeries[] = [USLGE_AFRICA_2026];

const base = (s: SlideSeries) => `/resources/${s.slug}`;
const pad = (n: number) => String(n).padStart(3, "0");

export const deckPdf = (s: SlideSeries, d: SlideDeck) => `${base(s)}/${d.file}`;
export const slideSrc = (s: SlideSeries, d: SlideDeck, n: number) => `${base(s)}/slides/${d.id}/${pad(n)}.webp`;
export const thumbSrc = (s: SlideSeries, d: SlideDeck, n: number) => `${base(s)}/thumbs/${d.id}/${pad(n)}.webp`;
/** The series page, opened at a deck (and slide). */
export const deckHref = (s: SlideSeries, d: SlideDeck, slide?: number) =>
  `${base(s)}#${d.id}${slide && slide > 1 ? `-slide-${slide}` : ""}`;

export const totalSlides = (s: SlideSeries) => s.decks.reduce((n, d) => n + d.slides, 0);
/** Numbered sessions in the series ("Session 5, part 1" and "part 2" count once; guest talks are not counted). */
export const totalSessions = (s: SlideSeries) =>
  new Set(s.decks.flatMap((d) => d.sessions.map((x) => x.label.match(/^Session (\d+)/)?.[1]).filter(Boolean))).size;

/** The deck presented at an event, if its slides are on the site. */
export function slidesForEvent(eventSlug: string): { series: SlideSeries; deck: SlideDeck } | null {
  for (const series of SLIDE_SERIES) {
    const deck = series.decks.find((d) => d.event === eventSlug);
    if (deck) return { series, deck };
  }
  return null;
}
