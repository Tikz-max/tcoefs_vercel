// Single source of truth for navigation, contact details and social links.

export const site = {
  name: "TETFund Centre of Excellence in Food Security",
  short: "TCoEFS",
  host: "University of Jos",
  tagline: "Feeding the future through knowledge and innovation.",
  email: "tcoefs@unijos.edu.ng",
  phone: "+234 803 437 7953",
  phoneHref: "tel:+2348034377953",
  address: ["University of Jos, Naraguta Campus", "Plateau State, Nigeria"],
  coordinates: "9.9640° N, 8.8803° E",
  mapUrl: "https://maps.app.goo.gl/TB3bqphYLNCMVNGq8",
  blogUrl: "https://blog.tcoefs-unijos.org",
};

export type NavChild = {
  label: string;
  href: string;
  description?: string;
  external?: boolean;
};

export type NavItem = {
  label: string;
  href?: string;
  /** One sentence shown in the mega menu beside the links. */
  intro?: string;
  /** Photograph and link featured in the mega menu. */
  feature?: { title: string; href: string; image: string; alt: string };
  children?: NavChild[];
};

/**
 * Whether the public can see the shop. While false, /shop and its orders answer
 * "not found" and nothing links to them. Before setting it to true, run
 * supabase/shop.sql (see supabase/README.md, "Shop").
 */
export const SHOP_OPEN: boolean = false;

// Sitemap. Every page on the site is reachable from here and from the footer.
export const navItems: NavItem[] = [
  {
    label: "About",
    href: "/about",
    intro:
      "A TETFund Centre of Excellence at the University of Jos, working on food security through research, training and enterprise.",
    feature: {
      title: "Meet the people behind the Centre",
      href: "/about/leadership",
      image: "/field/tetfund-evaluation.webp",
      alt: "Centre staff and TETFund evaluators outside the Centre building",
    },
    children: [
      { label: "The Centre", href: "/about", description: "Mandate, vision, mission and how we work" },
      { label: "Our people", href: "/about/leadership", description: "Leadership, scientific team and staff" },
      { label: "Facilities", href: "/about/facilities", description: "Greenhouse, laboratories and research farm" },
      { label: "Enterprise and demonstration", href: "/enterprise-demonstration", description: "Poultry, crops and income that sustains the Centre" },
    ],
  },
  {
    label: "Research",
    href: "/programmes/research-innovation",
    intro:
      "Applied research on climate-smart farming, livestock, seed systems, food economics and post-harvest losses.",
    feature: {
      title: "Better sheep and goats for Plateau's farmers",
      href: "/programmes/sheep-goat-breeding",
      image: "/field/sheep-weighing.webp",
      alt: "A ewe being weighed during selection for the breed improvement programme",
    },
    children: [
      { label: "Research areas", href: "/programmes/research-innovation", description: "Six themes and the projects under them" },
      { label: "Sheep and goat breeding", href: "/programmes/sheep-goat-breeding", description: "Artificial insemination and embryo transfer with USLGE and RSG" },
      { label: "How we do research", href: "/research-innovation", description: "From evidence to adoption on the farm" },
      { label: "Food security data", href: "/data", description: "Nigeria's hunger and farming figures beside Africa's and the world's" },
      { label: "Research repository", href: "/publications", description: "Papers by our scientists, with abstracts and open-access PDFs" },
    ],
  },
  {
    label: "Study and training",
    href: "/programmes",
    intro:
      "Postgraduate degrees across four clusters, and short practical courses for farmers, professionals and students.",
    feature: {
      title: "Post-harvest short course, February 2026",
      href: "/programmes/training-extension",
      image: "/field/postharvest-sorting.webp",
      alt: "Participants sorting tomatoes and peppers on the post-harvest course",
    },
    children: [
      { label: "All programmes", href: "/programmes", description: "Degrees, research and training at a glance" },
      { label: "Postgraduate study", href: "/programmes/postgraduate", description: "MSc programmes running; PhD awaiting accreditation" },
      { label: "Short courses and extension", href: "/programmes/training-extension", description: "Hands-on courses and farmer clinics" },
      { label: "Learning hub", href: "/learn", description: "Free lessons, recorded webinars and course dates" },
      { label: "Capacity building", href: "/training-capacity-building", description: "Training for institutions and staff" },
    ],
  },
  { label: "Partnerships", href: "/partnerships" },
  {
    label: "News and events",
    href: "/news/newsletters-events",
    intro: "Stories from the field, quarterly newsletters and upcoming events.",
    children: [
      { label: "Newsletters and upcoming events", href: "/news/newsletters-events", description: "Every quarterly issue and what is coming up" },
      { label: "Events", href: "/events", description: "Past workshops, training, webinars and visits" },
      { label: "Photo gallery", href: "/gallery", description: "Our work in photographs, 2025 to 2026" },
      { label: "Videos", href: "/videos", description: "Films from our YouTube channel" },
      { label: "Social media", href: "/social", description: "Our Facebook posts and YouTube films, live" },
      { label: "News", href: "https://blog.tcoefs-unijos.org", description: "Stories and announcements on the Centre blog", external: true },
    ],
  },
  { label: "Resources", href: "/resources" },
  ...(SHOP_OPEN ? [{ label: "Shop", href: "/shop", intro: "Produce from the Centre's farm and enterprise units" }] : []),
];

/**
 * Permanent address of the Centre's Facebook page, used by the embedded
 * timeline on /social (share links such as facebook.com/share/... do not
 * work there). If the page gets a username, use https://www.facebook.com/<username>.
 */
export const FACEBOOK_PAGE_URL = "https://www.facebook.com/profile.php?id=61579525078540";

export const socials = [
  {
    label: "LinkedIn",
    handle: "TETFund Centre of Excellence in Food Security (TCoEFS)",
    href: "https://www.linkedin.com/company/tetfund-centre-of-excellence-in-food-security-tcoefs-university-of-jos/",
  },
  {
    label: "Facebook",
    handle: "TCoEFS (Official)",
    href: "https://www.facebook.com/share/1NEhKDcopL/",
  },
  {
    label: "Instagram",
    handle: "@tcoefs",
    href: "https://www.instagram.com/tcoefs?igsh=MXQwNjlvN3AwN2JyYw==",
  },
  {
    label: "YouTube",
    handle: "@TETFund_TCoEFS",
    href: "https://www.youtube.com/@TETFund_TCoEFS",
  },
];
