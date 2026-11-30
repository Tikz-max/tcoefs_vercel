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
    src: "/hero/slides/delegation-goats.webp",
    alt: "Sheep and goats running past visiting U.S. partners and Centre staff at the Veterinary Teaching Hospital",
    caption: "U.S. Livestock Genetics Export and Reproduction Specialty Group delegation at the Veterinary Teaching Hospital, University of Jos, October 2025.",
  },
  {
    src: "/hero/slides/world-food-day-produce.webp",
    alt: "Bowls of tomatoes, carrots, potatoes, ginger and grains on display",
    caption: "Produce on display at Plateau State's World Food Day celebration, October 2025.",
  },
  {
    src: "/hero/slides/microscope.webp",
    alt: "A participant in a white coat looking into a microscope",
    caption: "A participant at the microscope during reproductive biotechnology training, November 2026.",
  },
  {
    src: "/hero/slides/farm-evaluators.webp",
    alt: "Evaluators and Centre staff examining freshly lifted crops on the research farm",
    caption: "TETFund evaluators inspecting crops on the Centre's research farm, September 2026.",
  },
  {
    src: "/hero/slides/dairy-students.webp",
    alt: "Students beside a row of cows in a milking parlour",
    caption: "Students affiliated with the Centre on a study visit to Arla Dano Dairy Village, October 2026.",
  },
  {
    src: "/hero/slides/inaugural-lecture.webp",
    alt: "Academics in red and blue gowns standing on stage",
    caption: "The 123rd University of Jos inaugural lecture, delivered by Deputy Director Prof. Uchele Okpanachi, April 2026.",
  },
  {
    src: "/hero/slides/programme-pen.webp",
    alt: "Goats and sheep in the animal pen for the small ruminant programme",
    caption: "Animals in the pen for the small ruminant breed improvement programme, Veterinary Teaching Hospital, November 2026.",
  },
  {
    src: "/hero/slides/world-food-day-hall.webp",
    alt: "A packed hall facing a decorated stage at the World Food Day celebration",
    caption: "Plateau State's World Food Day 2025 celebration, where the Centre's Director gave the keynote.",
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
