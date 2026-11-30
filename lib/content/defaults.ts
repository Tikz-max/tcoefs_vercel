// What the homepage shows when nothing has been saved in the admin yet.

export type HeroSlideView = { src: string; alt: string; caption: string };
export type StatView = {
  value: number;
  suffix: string;
  label: string;
  description: string;
};

export const defaultHeroSlides: HeroSlideView[] = [
  {
    src: "/field/planting-2026-team.webp",
    alt: "The planting team at work across ridged fields on the Centre's research farm",
    caption: "Planting the 2026 season on the research and demonstration farm, 26 May 2026.",
  },
  {
    src: "/field/pen-goats.webp",
    alt: "Goats and sheep in the animal pen at the Veterinary Teaching Hospital",
    caption: "Animals for the small ruminant breed improvement programme, November 2026.",
  },
  {
    src: "/field/postharvest-sorting.webp",
    alt: "Course participants sorting tomatoes and peppers on a training table",
    caption: "Sorting and grading fresh produce on the post-harvest short course, February 2026.",
  },
  {
    src: "/field/broilers-house.webp",
    alt: "White broiler chickens filling the Centre's poultry house",
    caption: "The Centre's first broiler cycle, December 2025: 1,550 birds, all sold.",
  },
];

export const defaultStats: StatView[] = [
  {
    value: 30,
    suffix: "+",
    label: "Scientific team members",
    description: "Researchers, faculty, and field scientists driving TCoEFS work",
  },
  {
    value: 500,
    suffix: "+",
    label: "Farmers trained",
    description: "In climate-smart agriculture and value addition practices",
  },
  {
    value: 15,
    suffix: "+",
    label: "Postgraduate programmes developed",
    description:
      "Accredited programmes building the next generation of food security experts",
  },
  {
    value: 10,
    suffix: "+",
    label: "Strategic partnerships activated",
    description: "With national institutions, industry, and international bodies",
  },
];
