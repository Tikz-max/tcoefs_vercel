// Plain-language definitions of the terms used across the site's data,
// lessons and programme pages. Each follows the defining body's own wording
// (WHO, FAO, OPHI and UNDP, NBS, World Bank) in simpler words.
// Shown on /learn/glossary and as pop-up definitions via <Term>.

export type GlossaryEntry = {
  id: string;
  term: string;
  /** One or two sentences, shown in the pop-up. */
  short: string;
  /** Extra detail for the glossary page. */
  more?: string;
  /** Who defines or measures it. */
  source?: string;
  /** Where on the site to see it in use. */
  see?: { href: string; label: string };
  /** Other entries worth reading next. */
  related?: string[];
};

export const GLOSSARY: GlossaryEntry[] = [
  {
    id: "food-security",
    term: "Food security",
    short:
      "When all people, at all times, can get enough safe and nutritious food to meet their needs and preferences for an active and healthy life.",
    more:
      "It rests on four pillars: food must be available, people must be able to get it (access), the body must be able to make use of it (utilisation), and all three must hold steadily over time (stability).",
    source: "World Food Summit, 1996 (FAO)",
    see: { href: "/data", label: "Food security data" },
    related: ["undernourishment", "food-insecurity", "zero-hunger"],
  },
  {
    id: "malnutrition",
    term: "Malnutrition",
    short:
      "Too little, too much or the wrong balance of energy and nutrients. It covers undernutrition (stunting, wasting, underweight), missing vitamins and minerals, and overweight.",
    source: "World Health Organization",
    related: ["stunting", "wasting", "underweight", "micronutrients"],
  },
  {
    id: "stunting",
    term: "Stunting",
    short:
      "A child under five who is too short for their age: height-for-age more than two standard deviations below the WHO growth standard. A sign of long-term undernutrition.",
    more:
      "Stunting builds up over months and years, often from poor diets, repeated infections and poor care in the first 1,000 days from pregnancy to a child's second birthday. Its effects on growth and learning are hard to reverse.",
    source: "World Health Organization; measured in Nigeria by the Demographic and Health Survey",
    see: { href: "/data#states", label: "Stunting, state by state" },
    related: ["severe-stunting", "wasting", "underweight", "standard-deviation"],
  },
  {
    id: "severe-stunting",
    term: "Severe stunting",
    short: "Height-for-age more than three standard deviations below the WHO growth standard: the most serious stunting.",
    source: "World Health Organization",
    see: { href: "/data#states", label: "Severe stunting, state by state" },
    related: ["stunting"],
  },
  {
    id: "wasting",
    term: "Wasting",
    short:
      "A child under five who is too thin for their height: weight-for-height more than two standard deviations below the WHO growth standard. A sign of recent, acute undernutrition.",
    more:
      "Wasting usually follows a recent sharp loss of weight or failure to gain weight, from too little food, illness or both. Severely wasted children are at high risk of dying and need urgent treatment.",
    source: "World Health Organization",
    see: { href: "/data#states", label: "Wasting, state by state" },
    related: ["stunting", "underweight"],
  },
  {
    id: "underweight",
    term: "Underweight",
    short:
      "A child under five whose weight is low for their age: weight-for-age more than two standard deviations below the WHO growth standard. It can reflect stunting, wasting or both.",
    source: "World Health Organization",
    see: { href: "/data#states", label: "Underweight, state by state" },
    related: ["stunting", "wasting"],
  },
  {
    id: "micronutrients",
    term: "Micronutrients",
    short:
      "Vitamins and minerals the body needs in small amounts, such as vitamin A, iron, iodine and zinc. Lacking them harms growth, health and learning even when there are enough calories.",
    source: "World Health Organization",
    related: ["malnutrition"],
  },
  {
    id: "undernourishment",
    term: "Undernourishment",
    short:
      "The share of people whose usual food intake does not give them enough energy for a normal, active and healthy life.",
    more:
      "FAO estimates it from national food supply, how food is shared out and people's energy needs. Figures are three-year averages, so they change slowly and lag events. It is SDG indicator 2.1.1.",
    source: "FAO (prevalence of undernourishment)",
    see: { href: "/data", label: "Undernourishment: Nigeria, Africa and the world" },
    related: ["food-insecurity", "zero-hunger"],
  },
  {
    id: "food-insecurity",
    term: "Moderate or severe food insecurity",
    short:
      "People who, at times during the year, were uncertain of getting food or had to skip meals or eat less. Severe means they ran out of food and, at worst, went a day or more without eating.",
    more:
      "Measured by asking people eight short questions (FAO's Food Insecurity Experience Scale). It is SDG indicator 2.1.2 and is reported as a three-year average.",
    source: "FAO, Food Insecurity Experience Scale",
    see: { href: "/data", label: "Food insecurity data" },
    related: ["undernourishment", "food-security"],
  },
  {
    id: "mpi",
    term: "Multidimensional poverty (MPI)",
    short:
      "Poverty measured by what people go without, not just income: ten indicators of health, education and living standards. A person is poor if deprived in at least a third of them, weighted.",
    more:
      "The global Multidimensional Poverty Index is published by the Oxford Poverty and Human Development Initiative (OPHI) and UNDP. Nigeria's National Bureau of Statistics publishes a separate national MPI with different indicators, so the two should not be compared directly.",
    source: "OPHI and UNDP, global MPI",
    see: { href: "/data#states", label: "Poverty, state by state" },
    related: ["severe-mpi"],
  },
  {
    id: "severe-mpi",
    term: "Severe multidimensional poverty",
    short: "People deprived in at least half of the weighted indicators of the global Multidimensional Poverty Index.",
    source: "OPHI and UNDP, global MPI",
    see: { href: "/data#states", label: "Severe poverty, state by state" },
    related: ["mpi"],
  },
  {
    id: "hunger-crisis",
    term: "Food crisis (Cadre Harmonisé phase 3 or worse)",
    short:
      "People who cannot meet their food needs without skipping meals or selling what they live by. The Cadre Harmonisé grades food insecurity from phase 1 (minimal) to phase 5 (catastrophe or famine); crisis or worse means phases 3 to 5.",
    more:
      "Governments and partners in West Africa and the Sahel run the analysis twice a year, once for the present season and once looking ahead to June to August, when food stocks run lowest.",
    source: "CILSS/AGRHYMET, Cadre Harmonisé",
    see: { href: "/data#states", label: "Hunger now, state by state" },
    related: ["food-insecurity", "undernourishment"],
  },
  {
    id: "food-inflation",
    term: "Food inflation",
    short:
      "How much food prices have risen over a period, usually the twelve months to a given month (year on year), measured by the food part of the Consumer Price Index.",
    more:
      "In Nigeria the National Bureau of Statistics publishes it each month, nationally and by state. NBS notes that state rates rest on different price weights, so compare states with care.",
    source: "National Bureau of Statistics (NBS)",
    see: { href: "/data#states", label: "Food inflation, state by state" },
    related: ["cpi"],
  },
  {
    id: "diet-cost",
    term: "Cost of a healthy diet",
    short:
      "The least an adult can spend in a day on foods sold locally that together meet dietary guidelines for a healthy diet.",
    more:
      "It picks the cheapest foods in each food group, so it is a floor and not what people usually spend. Comparing it with incomes shows how many people cannot afford to eat well.",
    source: "National Bureau of Statistics (NBS); FAO",
    see: { href: "/data#prices", label: "What a healthy diet costs in each state" },
    related: ["food-inflation"],
  },
  {
    id: "cpi",
    term: "Consumer Price Index (CPI)",
    short:
      "The changing price of a fixed basket of goods and services that households buy. Its rise over time is inflation.",
    source: "National Bureau of Statistics (NBS)",
    related: ["food-inflation"],
  },
  {
    id: "cereal-yield",
    term: "Cereal yield",
    short:
      "Grain harvested per hectare of land under cereals such as maize, rice, sorghum and millet, in kilograms. Higher yields mean more food from the same land.",
    source: "FAO and World Bank",
    see: { href: "/data", label: "Cereal yield data" },
    related: ["food-production"],
  },
  {
    id: "food-production",
    term: "Food production index",
    short:
      "Food crops and livestock produced in a year, compared with the 2014 to 2016 average, which is set at 100. A value of 120 means a fifth more than then.",
    source: "FAO and World Bank",
    see: { href: "/data", label: "Food production data" },
    related: ["cereal-yield"],
  },
  {
    id: "value-chain",
    term: "Value chain",
    short:
      "Every step a product goes through from farm to plate: inputs, growing or rearing, harvest, storage, processing, transport, sale and use, with value added at each step.",
    see: { href: "/learn#value-chains", label: "Post-harvest and value chains track" },
    related: ["post-harvest-loss"],
  },
  {
    id: "post-harvest-loss",
    term: "Post-harvest loss",
    short:
      "Food that is lost, or drops in quality, between harvest and sale, through poor handling, storage, pests or transport. What shops, caterers and households throw away is counted as food waste.",
    source: "FAO",
    see: { href: "/learn/post-harvest-management", label: "Lesson: post-harvest management" },
    related: ["value-chain"],
  },
  {
    id: "climate-smart-agriculture",
    term: "Climate-smart agriculture",
    short:
      "Farming that aims at three things together: higher productivity and incomes, resilience to a changing climate, and lower greenhouse gas emissions where possible.",
    source: "FAO",
    related: ["food-security"],
  },
  {
    id: "selective-breeding",
    term: "Genetic improvement",
    short:
      "Choosing the best animals or plants as parents, for traits such as growth, milk or disease resistance, so each generation performs better than the last.",
    see: { href: "/learn#sheep-and-goats", label: "Sheep and goat breeding track" },
    related: ["artificial-insemination", "embryo-transfer"],
  },
  {
    id: "artificial-insemination",
    term: "Artificial insemination (AI)",
    short:
      "Placing semen collected from a chosen male into a female by hand, so many farmers can use a superior sire without keeping one.",
    see: { href: "/learn/reproductive-biotechnology-readiness", label: "Lesson: getting ready for reproductive biotechnology" },
    related: ["embryo-transfer", "selective-breeding"],
  },
  {
    id: "embryo-transfer",
    term: "Embryo transfer",
    short:
      "Collecting embryos from a high-value female and placing them in other females, which carry them to birth, so she has far more offspring than she could alone.",
    see: { href: "/learn/reproductive-biotechnology-readiness", label: "Lesson: getting ready for reproductive biotechnology" },
    related: ["artificial-insemination", "selective-breeding"],
  },
  {
    id: "biosecurity",
    term: "Biosecurity",
    short:
      "Steps that keep diseases and pests out of a farm or herd and stop them spreading: quarantine of new animals, clean equipment, controlled visitors and vaccination.",
    see: { href: "/learn/sheep-goat-disease-parasites", label: "Lesson: disease, biosecurity and parasites" },
  },
  {
    id: "zero-hunger",
    term: "Zero Hunger (SDG 2)",
    short:
      "The second of the UN Sustainable Development Goals: end hunger, achieve food security and better nutrition, and promote sustainable agriculture by 2030.",
    source: "United Nations",
    related: ["undernourishment", "food-insecurity"],
  },
  {
    id: "dhs",
    term: "Demographic and Health Survey (DHS)",
    short:
      "A large national household survey of health and nutrition. Nigeria's latest, 2023-24, gives the stunting, wasting and underweight figures for each state on this site.",
    source: "National Population Commission and ICF",
    see: { href: "/data#states", label: "State figures from the survey" },
    related: ["stunting"],
  },
  {
    id: "standard-deviation",
    term: "Standard deviation",
    short:
      "A measure of how spread out values are around the average. Child growth is judged by how many standard deviations a child falls below the healthy median.",
    related: ["median", "stunting"],
  },
  {
    id: "median",
    term: "Median",
    short:
      "The middle value when all values are put in order: half are above it and half below. Unlike the average, one very high or low value barely moves it.",
    see: { href: "/data#states", label: "See the median on the state map" },
  },
];

export const glossaryById = (id: string) => GLOSSARY.find((g) => g.id === id);
export const GLOSSARY_SORTED = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term));
