// The learning hub (/learn): free lessons drawn from the Centre's own
// trainings, webinars, lectures and data. Each lesson points at an event
// (its text, photos and recording come from Admin > Events when it exists
// there) or at a film on the Centre's YouTube channel, or at a data tool.
// To add a lesson, add it to a track below; its page is built automatically.

export type LessonFormat = "Recorded webinar" | "Webinar" | "Training film" | "Lecture" | "Live webinar" | "Short course" | "Study visit" | "Interactive data";

export type Lesson = {
  slug: string;
  title: string;
  format: LessonFormat;
  /** Event this lesson is based on (lib/content/events.ts or Admin > Events). */
  event?: string;
  /** YouTube id; used when the event has none of its own. */
  video?: string;
  /** One or two sentences, when the event's own summary is not the right one. */
  summary?: string;
  /** What it covers, when the event lists no topics. */
  points?: string[];
  /** Who presented it. */
  by?: string;
  /** A tool on the site the lesson is about. */
  tool?: { href: string; label: string };
  image?: string;
};

export type Track = {
  slug: string;
  title: string;
  blurb: string;
  image: string;
  imageAlt: string;
  /** Where to go deeper on the main site. */
  more?: { href: string; label: string };
  lessons: Lesson[];
};

export const TRACKS: Track[] = [
  {
    slug: "sheep-and-goats",
    title: "Sheep and goat breeding and health",
    blurb:
      "The Centre's training series with U.S. Livestock Genetics Export and Reproduction Specialty Group: genetics and reproduction, readiness for artificial insemination and embryo transfer, nutrition and grazing, and disease and parasite control.",
    image: "/field/sheep-weighing.webp",
    imageAlt: "A ewe being weighed during selection for the breed improvement programme",
    more: { href: "/programmes/sheep-goat-breeding", label: "The sheep and goat breeding programme" },
    lessons: [
      {
        slug: "sheep-goat-breeding-genetics",
        title: "Breeding and genetic improvement",
        format: "Recorded webinar",
        event: "rsg-webinar",
        video: "E_sj7adyqgA",
        by: "Reproduction Specialty Group (RSG), for U.S. Livestock Genetics Export (USLGE)",
      },
      {
        slug: "reproductive-biotechnology-readiness",
        title: "Getting ready for reproductive biotechnology",
        format: "Training film",
        event: "lai-et-readiness-training",
        video: "wKborHRNadY",
        by: "Dr. Hendrik Du Toit, USLGE/RSG",
        points: [
          "Classroom sessions on laparoscopic insemination and embryo transfer",
          "Inspecting animal pens for readiness",
          "Visits to sheep and goat farms",
          "A demonstration of semen collection and evaluation",
        ],
      },
      {
        slug: "sheep-goat-nutrition-grazing",
        title: "Nutrition, production and grazing management",
        format: "Webinar",
        event: "uslge-nutrition-range-management-2026",
        by: "U.S. Livestock Genetics Export (USLGE)",
      },
      {
        slug: "sheep-goat-disease-parasites",
        title: "Disease surveillance, biosecurity and parasite control",
        format: "Live webinar",
        event: "uslge-disease-parasite-training-2026",
        by: "U.S. Livestock Genetics Export (USLGE)",
      },
    ],
  },
  {
    slug: "genetics-and-feed",
    title: "Genetics, feed and the future of food",
    blurb: "Lectures hosted by the Centre on genetics and genomics for food systems, and on turning waste into animal feed.",
    image: "/field/inaugural-lecture.webp",
    imageAlt: "The inaugural lecture at the University of Jos",
    more: { href: "/programmes/research-innovation", label: "The Centre's research areas" },
    lessons: [
      {
        slug: "genetics-and-food-security",
        title: "Genetics and food security",
        format: "Lecture",
        video: "katKpm79Zus",
        by: "Dr. Bob Weaber, Kansas State University",
        summary: "An international lecture on genetics and genomics for sustainable food systems.",
      },
      {
        slug: "waste-into-animal-feed",
        title: "Turning waste into animal feed",
        format: "Lecture",
        event: "okpanachi-inaugural-lecture",
        by: "Prof. Uchele Okpanachi, Deputy Director (Training and Research)",
      },
    ],
  },
  {
    slug: "value-chains",
    title: "Post-harvest and value chains",
    blurb: "Keeping food from going to waste after harvest, adding value, and how a commercial dairy value chain runs from herd to yoghurt.",
    image: "/field/postharvest-sorting.webp",
    imageAlt: "Participants sorting tomatoes and peppers on the post-harvest course",
    more: { href: "/programmes/training-extension", label: "Short courses and extension" },
    lessons: [
      {
        slug: "post-harvest-management",
        title: "Post-harvest management of fresh produce",
        format: "Short course",
        event: "postharvest-short-course",
        points: [
          "Reducing post-harvest losses",
          "Better produce handling",
          "Value addition and packaging",
          "Getting produce ready for market",
          "Writing a business plan in groups",
        ],
      },
      {
        slug: "dairy-value-chain",
        title: "Inside a commercial dairy value chain",
        format: "Study visit",
        event: "arla-dano-study-visit",
        points: ["Herd management and breeding", "Feed production", "Mechanised milking", "The cold chain", "Yoghurt processing"],
      },
    ],
  },
  {
    slug: "food-security-data",
    title: "Food security in numbers",
    blurb: "How to read Nigeria's figures on hunger and child nutrition, state by state and beside Africa and the world, with the Centre's interactive data.",
    image: "/field/planting-2026-rows.webp",
    imageAlt: "Rows of young crops on the Centre's research farm",
    more: { href: "/data", label: "Food security data" },
    lessons: [
      {
        slug: "child-nutrition-by-state",
        title: "Child nutrition, state by state",
        format: "Interactive data",
        summary:
          "What stunting, wasting and underweight mean, and how they differ across Nigeria's 36 states and the FCT, from the Nigeria Demographic and Health Survey 2023-24.",
        points: [
          "Stunting: children too short for their age, a sign of long-term undernutrition",
          "Wasting: children too thin for their height, a sign of recent, acute undernutrition",
          "Underweight: children whose weight is low for their age",
          "How to compare a state with the median state, and with 2018",
        ],
        tool: { href: "/data#states", label: "Open the state map" },
      },
      {
        slug: "nigeria-africa-world",
        title: "Nigeria beside Africa and the world",
        format: "Interactive data",
        summary:
          "Undernourishment, food insecurity, food production, cereal yield and farming's share of the economy, from FAO and World Bank open data.",
        points: [
          "What the prevalence of undernourishment measures",
          "Why hunger figures are three-year averages and lag the calendar",
          "Comparing Nigeria with Sub-Saharan Africa and the world",
          "Downloading the figures for your own work",
        ],
        tool: { href: "/data", label: "Open the indicators" },
      },
    ],
  },
];

export const ALL_LESSONS = TRACKS.flatMap((t) => t.lessons.map((l) => ({ ...l, track: t })));
export const lessonBySlug = (slug: string) => ALL_LESSONS.find((l) => l.slug === slug);

/** Short course areas the Centre offers (from the training and extension page). */
export const SHORT_COURSES = [
  "Wholesome Animal Products Processing (Meat, Egg, Milk)",
  "Agribusiness Development and Enterprise Management",
  "Climate-Smart Agricultural Practices",
  "Livestock Production and Feed Optimization",
  "Seed Systems and Crop Protection",
  "Food Processing and Value Addition",
];

/** Event kinds that count as learning, for the "Live and upcoming" list. */
export const LEARNING_KINDS = ["Webinar", "Training", "Short course", "Workshop", "Lecture", "Study visit"];

export const PROGRESS_KEY = "tcoefs-learn-done";
