// Homepage content drawn from the Centre's own record of its work (the
// Facebook page, August 2025 to November 2026). Every figure here was stated
// in the Centre's posts; edit this file to update them.

export type Spotlight = {
  label: string;
  title: string;
  body: string;
  image: string;
  alt: string;
  href: string;
  cta: string;
};

/** Current initiatives, shown in the homepage Spotlight (scrolls sideways). */
export const spotlights: Spotlight[] = [
  {
    label: "Livestock genetics",
    title: "Better sheep and goats for Plateau's farmers",
    body: "With U.S. Livestock Genetics Export, Reproduction Specialty Group and the Plateau State Government, the Centre is preparing veterinarians, technicians and students to improve local flocks through reproductive biotechnology.",
    image: "/field/pen-goats.webp",
    alt: "Goats and sheep in the programme pen at the Veterinary Teaching Hospital",
    href: "/events/lai-et-readiness-training",
    cta: "See the training",
  },
  {
    label: "Research farm",
    title: "A farm that teaches as it grows",
    body: "Nearly five hectares of plots and greenhouses where students and researchers test crops, seed and practices before they reach farmers.",
    image: "/field/planting-2026-rows.webp",
    alt: "The planting team working along ridged rows on the research farm",
    href: "/about/facilities",
    cta: "Visit the facilities",
  },
  {
    label: "Students",
    title: "Learning beyond the classroom",
    body: "Students from the University's Faculties of Agriculture and Veterinary Medicine, affiliated with the Centre, spent three days following a commercial dairy from herd to yoghurt.",
    image: "/field/dairy-visit.webp",
    alt: "Students from the Faculties of Agriculture and Veterinary Medicine, affiliated with the Centre, in the Arla Dano milking parlour",
    href: "/events/arla-dano-study-visit",
    cta: "See the visit",
  },
  {
    label: "Short courses",
    title: "Skills people can use the next morning",
    body: "Hands-on courses in post-harvest handling, animal products and livestock breeding, ending with business plans and certificates.",
    image: "/field/postharvest-sorting.webp",
    alt: "Course participants sorting tomatoes and peppers",
    href: "/programmes/training-extension",
    cta: "See the courses",
  },
  {
    label: "Science for the circular economy",
    title: "Turning waste into animal feed",
    body: "At the University's 123rd inaugural lecture, Deputy Director Prof. Uchele Okpanachi showed how agricultural waste can become protein-rich feed.",
    image: "/field/inaugural-lecture.webp",
    alt: "Academics in gowns on stage at the inaugural lecture",
    href: "/publications",
    cta: "Read our research",
  },
];

export type FieldNote = {
  date: string;
  title: string;
  body: string;
  image: string;
  alt: string;
  /** The full story, usually on the blog. */
  href?: string;
};

const BLOG = "https://blog.tcoefs-unijos.org/news";

/** Recent activity, newest first. */
export const fieldNotes: FieldNote[] = [
  {
    date: "November 2026",
    title: "Reproductive biotechnology training begins",
    body: "Veterinarians, technicians and final-year veterinary students began training towards laparoscopic insemination and embryo transfer in sheep and goats.",
    image: "/field/lai-training-group.webp",
    alt: "Participants and facilitators of the training outside the training building",
    href: `${BLOG}/centre-lai-et-training-2026`,
  },
  {
    date: "October 2026",
    title: "Students study a working dairy",
    body: "Two staff and six students from the Faculties of Agriculture and Veterinary Medicine spent three days at Arla Dano's Dairy Village in Kaduna State.",
    image: "/field/dairy-visit.webp",
    alt: "Students from the Faculties of Agriculture and Veterinary Medicine, affiliated with the Centre, in the Arla Dano milking parlour",
    href: `${BLOG}/centre-arla-dano-study-visit-2026`,
  },
  {
    date: "October 2026",
    title: "Ewes selected for breed improvement",
    body: "Each animal was weighed, blood-sampled and health-checked before quarantine, following research and animal-welfare ethics.",
    image: "/field/sheep-flock.webp",
    alt: "Sheep of several coat colours in a pen at the Centre",
    href: `${BLOG}/centre-ewe-selection-commissioner-2026`,
  },
  {
    date: "September 2026",
    title: "TETFund's evaluators walk the farm",
    body: "The evaluation moved from the meeting room to the crops, as evidence that the Centre's indicators translate into results.",
    image: "/field/farm-evaluation-plants.webp",
    alt: "The evaluation team examining plants on the research farm",
    href: `${BLOG}/centre-tetfund-me-visit-2026`,
  },
  {
    date: "April 2026",
    title: "Waste-to-feed at the 123rd inaugural lecture",
    body: "Deputy Director Prof. Uchele Okpanachi showed waste-based feeds with up to 16% more protein than millet, maize or guinea corn.",
    image: "/field/inaugural-lecture.webp",
    alt: "Academics in gowns on stage at the inaugural lecture",
    href: `${BLOG}/news14`,
  },
  {
    date: "October 2025",
    title: "Keynote at Plateau's World Food Day",
    body: "The Director delivered the keynote at the State celebration, covered by Channels Television.",
    image: "/field/world-food-day.webp",
    alt: "Guests and officials before the Plateau State World Food Day 2025 banner",
    href: `${BLOG}/centre-world-food-day-2025`,
  },
];
