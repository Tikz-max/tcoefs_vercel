// Events: shared type, date helpers, database mapping, and the built-in list
// the site shows until events are managed in Admin > Events (supabase/events.sql).
// Server loading is in lib/content/events-server.ts.

export type CentreEvent = {
  slug: string;
  /** ISO date (YYYY-MM-DD) or month (YYYY-MM) */
  start: string;
  end: string | null;
  kind: string;
  title: string;
  place: string;
  summary: string;
  partners: string[];
  photos: string[];
  /** YouTube video id, when there is a film of the event */
  video: string | null;
  /** Optional details, shown when present */
  time?: string;
  flyer?: string;
  topics?: string[];
  audience?: string;
  contact?: { name: string; email: string };
  /** Registration link; shown only while the event is upcoming */
  registerUrl?: string;
  /** Longer description, paragraphs separated by blank lines */
  details?: string;
  /** Show on the homepage while upcoming */
  featured?: boolean;
};

export type EventRow = {
  id: string;
  slug: string;
  start_date: string;
  end_date: string | null;
  time: string | null;
  kind: string;
  title: string;
  place: string;
  summary: string;
  details: string | null;
  topics: string[];
  audience: string | null;
  contact_name: string | null;
  contact_email: string | null;
  partners: string[];
  flyer_url: string | null;
  photos: string[];
  video_id: string | null;
  register_url: string | null;
  featured: boolean;
  is_published: boolean;
};

export type EventInput = Omit<EventRow, "id">;

const arr = (v: unknown) => (Array.isArray(v) ? (v as string[]).filter(Boolean) : []);
const opt = (v: string | null | undefined) => (v && v.trim() ? v.trim() : undefined);

export function rowToEvent(r: EventRow): CentreEvent {
  return {
    slug: r.slug,
    start: r.start_date,
    end: r.end_date || null,
    kind: r.kind || "Event",
    title: r.title,
    place: r.place ?? "",
    summary: r.summary ?? "",
    partners: arr(r.partners),
    photos: arr(r.photos),
    video: opt(r.video_id) ?? null,
    time: opt(r.time),
    flyer: opt(r.flyer_url),
    topics: arr(r.topics),
    audience: opt(r.audience),
    contact: r.contact_name || r.contact_email ? { name: r.contact_name ?? "", email: r.contact_email ?? "" } : undefined,
    registerUrl: opt(r.register_url),
    details: opt(r.details),
    featured: !!r.featured,
  };
}

export function eventToInput(e: CentreEvent): EventInput {
  return {
    slug: e.slug,
    start_date: e.start,
    end_date: e.end,
    time: e.time ?? null,
    kind: e.kind,
    title: e.title,
    place: e.place,
    summary: e.summary,
    details: e.details ?? null,
    topics: e.topics ?? [],
    audience: e.audience ?? null,
    contact_name: e.contact?.name ?? null,
    contact_email: e.contact?.email ?? null,
    partners: e.partners,
    flyer_url: e.flyer ?? null,
    photos: e.photos,
    video_id: e.video,
    register_url: e.registerUrl ?? null,
    featured: !!e.featured,
    is_published: true,
  };
}

/** Newest first; month-only dates sort as the first of the month. */
export const byDateDesc = (a: Pick<CentreEvent, "start">, b: Pick<CentreEvent, "start">) =>
  (b.start.length === 7 ? `${b.start}-01` : b.start).localeCompare(a.start.length === 7 ? `${a.start}-01` : a.start);

/** Picture for cards and link previews: flyer, else first photo. */
export const coverOf = (e: Pick<CentreEvent, "flyer" | "photos">) => e.flyer ?? e.photos[0] ?? null;

export const builtInEvents: CentreEvent[] = [
  {
    "slug": "uslge-disease-parasite-training-2026",
    "featured": true,
    "start": "2026-12-14",
    "end": null,
    "kind": "Webinar",
    "title": "Sheep and Goat Disease and Parasite Training: Africa",
    "place": "Online (Zoom)",
    "time": "2:00 pm WAT",
    "summary": "An online training from U.S. Livestock Genetics Export (USLGE), shared by the Centre, on keeping sheep and goat flocks healthy through disease surveillance, biosecurity and parasite control.",
    "topics": [
      "Disease surveillance and management: how to identify, monitor and manage diseases in sheep and goats",
      "Biosecurity: preventing disease outbreaks and protecting flock and herd health",
      "Parasite control: effective strategies for parasite prevention and management"
    ],
    "contact": { "name": "Prof. Dauda Bawa", "email": "bawadb@unijos.edu.ng" },
    "partners": ["U.S. Livestock Genetics Export"],
    "flyer": "/events/uslge-disease-parasite-training-2026-12-14.webp",
    "photos": [],
    "video": null,
    "registerUrl": "https://zoom.us/meeting/register/sXpdnbxBT9Ov-hXieY-xwg#/registration"
  },
  {
    "slug": "uslge-nutrition-range-management-2026",
    "featured": true,
    "start": "2026-12-07",
    "end": null,
    "kind": "Webinar",
    "title": "Sheep and Goat Nutrition, Production and Grazing Management Training: Africa",
    "place": "Online (Zoom), with a group session at the University of Jos",
    "time": "2:00 pm to 3:00 pm WAT",
    "summary": "An online training from U.S. Livestock Genetics Export (USLGE), shared by the Centre, on small ruminant nutrition, ram and buck management, grazing and preparing rams and bucks for semen collection. Participants at the University of Jos followed it together in one room, alongside others who joined on Zoom.",
    "details": "The session followed a ewe or doe through the seven phases of her production cycle, and how her nutritional needs change from one phase to the next. It covered managing rams and bucks for health and breeding performance, and using feed and grazing resources to meet a flock's nutritional needs.\n\nThe last topic, training rams and bucks for semen collection, is the groundwork for a semen collection programme. It builds on the Centre's November training in reproductive biotechnology with USLGE and Reproduction Specialty Group, towards laparoscopic insemination and embryo transfer in sheep and goats.\n\nThe slides from the session can be viewed and downloaded on this page. The next session in the series, on disease, biosecurity and parasite control, followed on 14 December 2026.",
    "topics": [
      "The seven phases of ewe and doe production and their changing nutritional needs",
      "Successful ram and buck management for better breeding performance",
      "Nutrition and range management for effective flock nutrition",
      "Training rams and bucks for semen collection"
    ],
    "audience": "Veterinarians, animal scientists, livestock researchers, extension officers, students, farmers and other livestock stakeholders",
    "contact": { "name": "Prof. Dauda Bawa", "email": "bawadb@unijos.edu.ng" },
    "partners": ["U.S. Livestock Genetics Export"],
    "flyer": "/events/uslge-nutrition-range-management-2026-12-07.webp",
    "photos": [
      "/field/gallery/2026-12-07_uslge-nutrition-training_01.webp",
      "/field/gallery/2026-12-07_uslge-nutrition-training_02.webp",
      "/field/gallery/2026-12-07_uslge-nutrition-training_03.webp",
      "/field/gallery/2026-12-07_uslge-nutrition-training_04.webp",
      "/field/gallery/2026-12-07_uslge-nutrition-training_05.webp",
      "/field/gallery/2026-12-07_uslge-nutrition-training_06.webp",
      "/field/gallery/2026-12-07_uslge-nutrition-training_07.webp"
    ],
    "video": null,
    "registerUrl": "https://zoom.us/meeting/register/3qS4ub3WTUSpk4hubVjO6Q#/registration"
  },
  {
    "slug": "lai-et-readiness-training",
    "start": "2026-11-04",
    "end": "2026-11-06",
    "kind": "Training",
    "title": "Reproductive biotechnology training and readiness evaluation",
    "place": "Veterinary Teaching Hospital, University of Jos",
    "summary": "Classroom sessions, an animal pen inspection, farm visits and a demonstration of semen collection and evaluation, led by Dr. Hendrik Du Toit of USLGE/RSG to assess readiness for laparoscopic insemination and embryo transfer in sheep and goats. Veterinarians, technicians, livestock officers and final-year veterinary students took part.",
    "partners": [
      "U.S. Livestock Genetics Export",
      "Reproduction Specialty Group",
      "Plateau State Government",
      "Cochran Fellows (Nigeria Chapter)"
    ],
    "photos": [
      "/field/gallery/2026-11-06_lai-et-training-practical_01.webp",
      "/field/gallery/2026-11-06_lai-et-training-practical_02.webp",
      "/field/gallery/2026-11-06_lai-et-training-practical_03.webp",
      "/field/gallery/2026-11-06_lai-et-training-practical_04.webp",
      "/field/gallery/2026-11-06_lai-et-training-practical_05.webp",
      "/field/gallery/2026-11-04_lai-et-farm-visits_01.webp",
      "/field/gallery/2026-11-04_lai-et-pen-inspection_01.webp",
      "/field/gallery/2026-11-04_lai-et-pen-inspection_02.webp",
      "/field/gallery/2026-11-04_lai-et-training-day1_01.webp"
    ],
    "video": "wKborHRNadY"
  },
  {
    "slug": "rsg-webinar",
    "start": "2026-11-02",
    "kind": "Webinar",
    "title": "Sheep and Goat Breeding and Genetics Improvement Training",
    "place": "Online (Zoom)",
    "time": "1:00 pm WAT",
    "summary": "An online training organised by U.S. Livestock Genetics Export (USLGE) and presented by Reproduction Specialty Group (RSG), shared by the Centre, on advancing sheep and goat production through reproductive technologies, artificial insemination and genetic selection.",
    "topics": [
      "Reproductive anatomy and physiology",
      "Artificial insemination (AI)",
      "Laparoscopic AI (LAI) and the Splash technique",
      "Breed selection and genetic improvement for Nigeria and Kenya"
    ],
    "audience": "Veterinarians, animal scientists, extension officers, researchers, students, farmers and other livestock stakeholders",
    "contact": { "name": "Prof. Dauda Bawa", "email": "bawadb@unijos.edu.ng" },
    "flyer": "/events/uslge-rsg-webinar-2026-11-02.webp",
    "registerUrl": "https://zoom.us/meeting/register/d0_m_akwQqm2GHlYWX1--w",
    "partners": [
      "U.S. Livestock Genetics Export",
      "Reproduction Specialty Group"
    ],
    "photos": [],
    "end": null,
    "video": "E_sj7adyqgA"
  },
  {
    "slug": "arla-dano-study-visit",
    "start": "2026-10",
    "kind": "Study visit",
    "title": "Students' study visit to Arla Dano Dairy Village",
    "place": "Damau, Kaduna State",
    "summary": "Two staff and six students from Agriculture and Veterinary Medicine spent three days following a commercial dairy value chain: herd management and breeding, feed production, mechanised milking, cold chain and yoghurt processing.",
    "partners": [
      "Arla Dano Dairy Farm"
    ],
    "photos": [
      "/field/gallery/2026-11-11_arla-dano-study-visit_01.webp",
      "/field/gallery/2026-11-11_arla-dano-study-visit_02.webp",
      "/field/gallery/2026-11-11_arla-dano-study-visit_04.webp",
      "/field/gallery/2026-11-11_arla-dano-study-visit_08.webp"
    ],
    "end": null,
    "video": null
  },
  {
    "slug": "small-ruminant-stakeholders",
    "start": "2026-10-22",
    "kind": "Meeting",
    "title": "Small ruminant programme stakeholder meeting",
    "place": "Veterinary Teaching Hospital, University of Jos",
    "summary": "Ministry and veterinary hospital representatives reviewed progress on the Small Ruminant Development Enhancement Programme and inspected the new animal housing ahead of an evaluation visit.",
    "partners": [
      "Plateau State Government"
    ],
    "photos": [
      "/field/gallery/2026-10-22_small-ruminant-stakeholders_01.webp"
    ],
    "end": null,
    "video": null
  },
  {
    "slug": "sheep-goat-selection",
    "start": "2026-10-08",
    "kind": "Field work",
    "title": "Selection of ewes for breed improvement, and the Commissioner's visit",
    "place": "University of Jos",
    "summary": "Ouda, Balami, Red Sokoto and Sahel ewes were weighed, blood-sampled and health-checked before quarantine. The Commissioner for Livestock Development, Veterinary Services and Fisheries, Hon. Samson Ishaku Bugama, visited the facilities.",
    "partners": [
      "Plateau State Government",
      "Reproduction Specialty Group",
      "U.S. Livestock Genetics Export"
    ],
    "photos": [
      "/field/gallery/2026-10-08_commissioner-visit_01.webp",
      "/field/gallery/2026-10-08_sheep-goat-selection_01.webp",
      "/field/gallery/2026-10-08_sheep-goat-selection_03.webp",
      "/field/gallery/2026-10-08_sheep-goat-selection_05.webp",
      "/field/gallery/2026-10-08_sheep-goat-selection_06.webp",
      "/field/gallery/2026-10-08_sheep-goat-selection_08.webp"
    ],
    "end": null,
    "video": null
  },
  {
    "slug": "tetfund-me-visit-2026",
    "start": "2026-09-18",
    "kind": "Evaluation",
    "title": "TETFund Monitoring and Evaluation visit",
    "place": "TCoEFS and University of Jos",
    "summary": "A team from TETFund headquarters led by Dr. Comfort Ochepo met the scientific team and postgraduate students, inspected the research farm and met the Vice-Chancellor and University Management.",
    "partners": [
      "TETFund"
    ],
    "photos": [
      "/field/gallery/2026-09-18_tetfund-me-visit-farm_02.webp",
      "/field/gallery/2026-09-18_tetfund-me-visit-farm_03.webp"
    ],
    "end": null,
    "video": null
  },
  {
    "slug": "planting-2026",
    "start": "2026-05-02",
    "end": "2026-05-27",
    "kind": "Field work",
    "title": "Land preparation and planting for the 2026 season",
    "place": "Teaching, Research and Demonstration Farm",
    "summary": "Land was prepared and soybean, sorghum (Short Kaura) and groundnut planted from certified improved seed on the Centre's farm.",
    "partners": [],
    "photos": [
      "/field/gallery/2026-05-02_farm-preparation_03.webp",
      "/field/gallery/2026-05-27_planting-season_01.webp",
      "/field/gallery/2026-05-27_planting-season_05.webp"
    ],
    "video": null
  },
  {
    "slug": "okpanachi-inaugural-lecture",
    "start": "2026-04-28",
    "kind": "Lecture",
    "title": "123rd University of Jos inaugural lecture by Prof. Uchele Okpanachi",
    "place": "University of Jos",
    "summary": "The Deputy Director (Training and Research) argued for turning waste into animal feed as part of a circular economy, reporting waste-based feeds with up to 16% more protein than conventional grains.",
    "partners": [],
    "photos": [
      "/field/gallery/2026-04-28_inaugural-lecture_02.webp",
      "/field/gallery/2026-04-28_inaugural-lecture_03.webp",
      "/field/gallery/2026-04-28_inaugural-lecture_05.webp"
    ],
    "end": null,
    "video": null
  },
  {
    "slug": "tetfund-es-visit",
    "start": "2026-03-29",
    "kind": "Visit",
    "title": "Visit of the TETFund Executive Secretary, Arc. Sonny Echono",
    "place": "University of Jos",
    "summary": "The Centre acknowledged the visit of TETFund's Executive Secretary to the University.",
    "partners": [
      "TETFund"
    ],
    "photos": [
      "/field/gallery/2026-03-29_tetfund-es-visit_01.webp"
    ],
    "end": null,
    "video": null
  },
  {
    "slug": "postharvest-short-course",
    "start": "2026-02-16",
    "end": "2026-03-07",
    "kind": "Short course",
    "title": "Short course in post-harvest management of fresh produce",
    "place": "TCoEFS, University of Jos",
    "summary": "Two weeks of practical sessions on reducing losses after harvest, a field trip to EcoFarms and Agro Services, group business plans and certificates for every participant.",
    "partners": [
      "EcoFarms and Agro Services"
    ],
    "photos": [
      "/field/gallery/2026-02-16_postharvest-course-launch_01.webp",
      "/field/gallery/2026-02-16_postharvest-course-launch_02.webp",
      "/field/gallery/2026-02-22_postharvest-course-day4_01.webp",
      "/field/gallery/2026-02-22_postharvest-course-day4_02.webp",
      "/field/gallery/2026-02-22_postharvest-ecofarms-trip_01.webp",
      "/field/gallery/2026-03-07_postharvest-certificates_01.webp"
    ],
    "video": null
  },
  {
    "slug": "tetfund-evaluation-feb-2026",
    "start": "2026-02-17",
    "kind": "Evaluation",
    "title": "TETFund evaluation visit",
    "place": "TCoEFS and University of Jos",
    "summary": "A five-member delegation of TETFund evaluators visited the Centre and paid a courtesy call on the University.",
    "partners": [
      "TETFund"
    ],
    "photos": [
      "/field/gallery/2026-02-17_tetfund-evaluation-centre_01.webp"
    ],
    "end": null,
    "video": null
  },
  {
    "slug": "broiler-cycle",
    "start": "2025-12",
    "kind": "Enterprise",
    "title": "First broiler production cycle",
    "place": "TCoEFS poultry unit",
    "summary": "The Centre's first enterprise cycle raised broilers under research-led feeding and hygiene standards for the festive season.",
    "partners": [],
    "photos": [
      "/field/gallery/2025-12-16_broiler-production_01.webp",
      "/field/gallery/2025-12-16_broiler-production_02.webp"
    ],
    "end": null,
    "video": null
  },
  {
    "slug": "world-food-day-2025",
    "start": "2025-10-16",
    "end": "2025-10-19",
    "kind": "Event",
    "title": "World Food Day 2025, Plateau State celebration",
    "place": "Jos, Plateau State",
    "summary": "The Director delivered the keynote at the State's celebration under the theme “Hand in Hand for Better Foods and a Better Future”, covered by Channels Television.",
    "partners": [
      "Plateau State Government"
    ],
    "photos": [
      "/field/gallery/2025-10-19_world-food-day_03.webp",
      "/field/gallery/2025-10-19_world-food-day_04.webp",
      "/field/gallery/2025-10-19_world-food-day_05.webp"
    ],
    "video": null
  },
  {
    "slug": "uslge-rsg-mission-2025",
    "start": "2025-10-14",
    "end": "2025-10-19",
    "kind": "Visit",
    "title": "U.S. delegation's evaluation mission for small ruminant development",
    "place": "Jos and Vom, Plateau State",
    "summary": "A week-long mission by USLGE and RSG: the Veterinary Teaching Hospital, Plateau L-PRES, local sheep and goat farmers and the National Veterinary Research Institute, Vom.",
    "partners": [
      "U.S. Livestock Genetics Export",
      "Reproduction Specialty Group",
      "Plateau L-PRES",
      "NVRI Vom"
    ],
    "photos": [
      "/field/gallery/2025-10-14_uslge-rsg-arrival_01.webp",
      "/field/gallery/2025-10-14_uslge-rsg-vet-hospital_01.webp",
      "/field/gallery/2025-10-14_uslge-rsg-vet-hospital_02.webp",
      "/field/gallery/2025-10-18_uslge-rsg-farmer-visit_01.webp",
      "/field/gallery/2025-10-18_uslge-rsg-farmer-visit_02.webp",
      "/field/gallery/2025-10-18_uslge-rsg-farmer-visit_03.webp",
      "/field/gallery/2025-10-18_uslge-rsg-lpres-office_01.webp",
      "/field/gallery/2025-10-19_uslge-rsg-nvri-vom_01.webp",
      "/field/gallery/2025-10-19_uslge-rsg-nvri-vom_02.webp"
    ],
    "video": null
  },
  {
    "slug": "capacity-workshop-2025",
    "start": "2025-09-28",
    "end": "2025-10-06",
    "kind": "Workshop",
    "title": "Four-day capacity-building workshop",
    "place": "Miango Rest Home, Jos",
    "summary": "“Repositioning TCoEFS for teaching, research, innovation excellence and institutional sustainability”: industry partnerships, strategic planning, TETFund's Disbursement-Linked Indicators and tours of the farm, laboratories and Veterinary Teaching Hospital.",
    "partners": [],
    "photos": [
      "/field/gallery/2025-09-28_capacity-workshop-opening_01.webp",
      "/field/gallery/2025-10-01_vet-teaching-hospital_03.webp",
      "/field/gallery/2025-10-01_vet-teaching-hospital_05.webp",
      "/field/gallery/2025-10-01_workshop-farm-tour_02.webp",
      "/field/gallery/2025-10-06_capacity-workshop-closing_01.webp"
    ],
    "video": null
  },
  {
    "slug": "saa-giz-visit",
    "start": "2025-08-15",
    "kind": "Visit",
    "title": "Sasakawa Africa Association and GIZ engagement visit",
    "place": "University of Jos",
    "summary": "Talks on bringing climate-smart and regenerative agriculture, including potato agroforestry, into curricula, and on Farmer Field Business Schools and evidence-based policy, under the SIFTAS project.",
    "partners": [
      "Sasakawa Africa Association",
      "GIZ"
    ],
    "photos": [],
    "end": null,
    "video": null
  }
];

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

function part(d: string) {
  const [y, m, day] = d.split("-").map(Number);
  return { y, m, day };
}

/** "4 to 6 November 2026", "October 2026", "16 February to 7 March 2026" */
/** True until the end of the event's last day (Lagos time is close enough to UTC+1). */
export function isUpcoming(e: Pick<CentreEvent, "start" | "end">, now = new Date()) {
  const last = e.end ?? e.start;
  if (last.length < 10) return false;
  return new Date(`${last}T23:59:59+01:00`).getTime() >= now.getTime();
}

export function eventDate(e: Pick<CentreEvent, "start" | "end">) {
  const a = part(e.start);
  if (!a.day) return `${MONTHS[a.m - 1]} ${a.y}`;
  if (!e.end) return `${a.day} ${MONTHS[a.m - 1]} ${a.y}`;
  const b = part(e.end);
  if (a.m === b.m && a.y === b.y) return `${a.day} to ${b.day} ${MONTHS[a.m - 1]} ${a.y}`;
  return `${a.day} ${MONTHS[a.m - 1]} to ${b.day} ${MONTHS[b.m - 1]} ${b.y}`;
}

/** @deprecated use getEvents() from lib/content/events-server.ts */
export const events = builtInEvents;
