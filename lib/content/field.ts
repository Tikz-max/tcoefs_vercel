// Homepage content drawn from the Centre's own record of its work (the
// Facebook page, August 2025 to November 2026). Every figure here was stated
// in the Centre's posts; edit this file to update them.

export type StoryStep = {
  when: string;
  title: string;
  body: string;
  image: string;
  alt: string;
};

/** From idle land to a working farm, in the order it happened. */
export const farmStory: StoryStep[] = [
  {
    when: "2025",
    title: "A greenhouse and four hectares, waiting to be used",
    body: "The Centre had a greenhouse complex and four hectares of allocated land at the University of Jos. Both had seen limited use.",
    image: "/field/greenhouse-signboard.webp",
    alt: "Visitors at the Centre's greenhouse and screenhouse, beside the project signboard",
  },
  {
    when: "December 2025",
    title: "1,550 broilers reared and sold out",
    body: "The first enterprise cycle raised broilers to more than 3 kg live weight under research-led feeding and strict hygiene. Every bird was sold before Christmas.",
    image: "/field/broilers-house.webp",
    alt: "White broiler chickens filling the Centre's poultry house",
  },
  {
    when: "Early 2026",
    title: "The proceeds went back into the soil",
    body: "Income from the poultry cycle paid for crop production: groundnut, maize, dwarf guinea corn, soybean, rice and potatoes.",
    image: "/field/farm-tractor.webp",
    alt: "Farm workers preparing a tractor and disc harrow on the research farm",
  },
  {
    when: "26 May 2026",
    title: "A season planted from certified seed",
    body: "Soybean, sorghum (Short Kaura) and groundnut went into nearly five hectares and ten plots, all from certified improved seed. The plots double as teaching ground for students.",
    image: "/field/planting-2026-rows.webp",
    alt: "The planting team working along freshly ridged rows on the research farm",
  },
  {
    when: "September 2026",
    title: "TETFund's evaluators saw it in the ground",
    body: "A Monitoring and Evaluation team from TETFund headquarters inspected the farm. They commended the move from underused infrastructure to income-generating production.",
    image: "/field/farm-evaluation.webp",
    alt: "The TETFund evaluation team and Centre staff beside a healthy crop plot",
  },
];

export type LedgerItem = { when: string; figure: string; text: string };

/** Short, dated record shown under the homepage headline. */
export const ledger: LedgerItem[] = [
  {
    when: "December 2025",
    figure: "1,550",
    text: "broilers reared and sold in the Centre's first enterprise cycle",
  },
  {
    when: "2026 season",
    figure: "10 plots",
    text: "on a research and demonstration farm of nearly five hectares",
  },
  {
    when: "Small ruminant programme",
    figure: "1 of 5",
    text: "states taking part, with Plateau chosen as the pilot",
  },
  {
    when: "October 2026",
    figure: "4 breeds",
    text: "of ewes selected for genetic improvement: Ouda, Balami, Red Sokoto and Sahel",
  },
];

export type FieldNote = {
  date: string;
  title: string;
  body: string;
  image: string;
  alt: string;
};

/** Recent activity, newest first. */
export const fieldNotes: FieldNote[] = [
  {
    date: "November 2026",
    title: "Students study a working dairy",
    body: "Two staff and six students spent three days at Arla Dano's Dairy Village in Kaduna State, from herd management to yoghurt processing.",
    image: "/field/dairy-visit.webp",
    alt: "TCoEFS students beside the cows in the Arla Dano milking parlour",
  },
  {
    date: "November 2026",
    title: "Reproductive biotechnology training begins",
    body: "Veterinarians, technicians and final-year veterinary students trained in laparoscopic artificial insemination and embryo transfer.",
    image: "/field/lai-training-group.webp",
    alt: "Participants and facilitators of the training outside the training building",
  },
  {
    date: "October 2026",
    title: "Ewes selected for breed improvement",
    body: "Each animal was weighed, blood-sampled and health-checked before quarantine, following research and animal-welfare ethics.",
    image: "/field/sheep-flock.webp",
    alt: "Sheep of several coat colours in a pen at the Centre",
  },
  {
    date: "September 2026",
    title: "TETFund's evaluators walk the farm",
    body: "The evaluation moved from the meeting room to the crops, as evidence that the Centre's indicators translate into results.",
    image: "/field/farm-evaluation-plants.webp",
    alt: "The evaluation team examining plants on the research farm",
  },
  {
    date: "April 2026",
    title: "Waste-to-feed at the 123rd inaugural lecture",
    body: "Deputy Director Prof. Uchele Okpanachi showed waste-based feeds with up to 16% more protein than millet, maize or guinea corn.",
    image: "/field/inaugural-lecture.webp",
    alt: "Academics in gowns on stage at the inaugural lecture",
  },
  {
    date: "October 2025",
    title: "Keynote at Plateau's World Food Day",
    body: "The Director delivered the keynote at the State celebration, covered by Channels Television.",
    image: "/field/world-food-day.webp",
    alt: "Guests and officials before the Plateau State World Food Day 2025 banner",
  },
];
