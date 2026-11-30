// "Ask TCoEFS": answers questions from the Centre's own information.
// No AI service is used and nothing is invented: a question is matched to a
// written answer, a staff member, or the closest pages on the site. When
// nothing fits, it says so and points to the contact page.

export type AskLink = { label: string; href: string; external?: boolean };
export type Reply = { text: string; links?: AskLink[] };
export type IndexEntry = { type: string; title: string; text: string; href: string; external?: boolean };
export type Contact = { email: string; phone: string; address: string };

type Intent = {
  id: string;
  /** Single words (matched on word stems) */
  words: string[];
  /** Phrases (matched anywhere) count double */
  phrases?: string[];
  reply: (c: Contact) => Reply;
};

const STOP = new Set(
  "a an the is are am was were be to of in on at for and or but with by from as it its this that these those i me my we our you your he she they them can could would should will do does did how what when where which who whom why please tell about any some there here have has had get give know want like just also more much many".split(" "),
);

/** Lower-case words with a light stem (plural and -ing/-ed endings). */
export function stems(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((w) => {
      if (w.length > 4 && w.endsWith("ies")) return `${w.slice(0, -3)}y`;
      if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
      if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
      return w;
    });
}

const INTENTS: Intent[] = [
  {
    id: "phd",
    words: ["phd", "doctorate", "doctoral", "doctor of philosophy"],
    phrases: ["phd programme", "phd open"],
    reply: () => ({
      text: "PhD programmes have been developed and will open for admission once accreditation is complete. Master's (MSc) programmes are running now.",
      links: [{ label: "Postgraduate study", href: "/programmes/postgraduate" }],
    }),
  },
  {
    id: "apply",
    words: ["apply", "application", "admission", "admit", "postgraduate", "master", "masters", "msc", "enrol", "enroll", "register", "fee", "fees", "tuition", "requirement", "eligibility", "study", "student"],
    phrases: ["how do i apply", "entry requirement", "school fee"],
    reply: () => ({
      text: "Master's (MSc) programmes are running now. Admission is through the University of Jos School of Postgraduate Studies, and the Centre can advise on programmes, requirements and fees.",
      links: [
        { label: "Postgraduate study", href: "/programmes/postgraduate" },
        { label: "Ask the Centre", href: "/contact" },
      ],
    }),
  },
  {
    id: "courses",
    words: ["course", "short", "training", "train", "workshop", "certificate", "harvest", "postharvest", "processing", "skill", "capacity"],
    phrases: ["short course", "post harvest"],
    reply: () => ({
      text: "The Centre runs hands-on short courses (for example post-harvest management of fresh produce, animal products processing and livestock breeding) and capacity-building workshops. Upcoming courses are announced on the newsletters and events page.",
      links: [
        { label: "Short courses", href: "/programmes/training-extension" },
        { label: "Upcoming events", href: "/news/newsletters-events" },
      ],
    }),
  },
  {
    id: "partner",
    words: ["partner", "partnership", "collaborate", "collaboration", "fund", "funding", "donor", "donate", "sponsor", "support", "invest", "grant", "proposal"],
    reply: () => ({
      text: "The Centre welcomes universities, development partners, government, industry and donors: joint research, training, demonstration projects, infrastructure and scholarships.",
      links: [
        { label: "Partnerships", href: "/partnerships" },
        { label: "Contact the Centre", href: "/contact" },
      ],
    }),
  },
  {
    id: "publications",
    words: ["publication", "paper", "journal", "article", "doi", "cite", "citation", "thesis", "report"],
    reply: () => ({
      text: "Publications by the Centre's scientists are listed with DOIs and ready-to-copy citations. Reports and training materials are under Resources.",
      links: [
        { label: "Publications", href: "/publications" },
        { label: "Resources", href: "/resources" },
      ],
    }),
  },
  {
    id: "livestock",
    words: ["sheep", "goat", "ruminant", "insemination", "embryo", "breed", "breeding", "genetic", "genetics", "livestock", "rsg", "uslge", "animal", "veterinary"],
    reply: () => ({
      text: "With U.S. Livestock Genetics Export, Reproduction Specialty Group and the Plateau State Government, the Centre is preparing to improve local sheep and goat flocks through reproductive biotechnology, starting with training and the selection of animals.",
      links: [{ label: "Events and training", href: "/events" }],
    }),
  },
  {
    id: "research",
    words: ["research", "area", "theme", "climate", "crop", "seed", "economics", "soil", "food security", "innovation", "project"],
    reply: () => ({
      text: "Research covers climate-smart agriculture, livestock production and genetics, crop and seed systems, agricultural economics, post-harvest systems and inclusive food systems.",
      links: [
        { label: "Research areas", href: "/programmes/research-innovation" },
        { label: "Publications", href: "/publications" },
      ],
    }),
  },
  {
    id: "people",
    words: ["staff", "team", "people", "director", "deputy", "researcher", "scientist", "lecturer", "leadership", "management"],
    reply: () => ({
      text: "The Centre is led by its Director, Prof. Dauda B. Bawa, with two Deputy Directors, a scientific team and administrative staff. Each has a profile with their expertise.",
      links: [{ label: "Our people", href: "/about/leadership" }],
    }),
  },
  {
    id: "location",
    words: ["where", "location", "address", "located", "direction", "directions", "campus", "map", "office", "naraguta"],
    phrases: ["how do i get there", "find you"],
    reply: (c) => ({ text: `The Centre is at the ${c.address}.`, links: [{ label: "Contact and map", href: "/contact" }] }),
  },
  {
    id: "contact",
    words: ["contact", "email", "phone", "call", "reach", "number", "whatsapp", "telephone", "mail"],
    reply: (c) => ({ text: `Email ${c.email} or call ${c.phone}. You can also send a message through the contact form.`, links: [{ label: "Contact the Centre", href: "/contact" }] }),
  },
  {
    id: "events",
    words: ["event", "webinar", "upcoming", "news", "newsletter", "conference", "seminar", "lecture", "happening", "update"],
    reply: () => ({
      text: "Past events, webinars and training are in the events archive; upcoming events and quarterly newsletters are on the newsletters page.",
      links: [
        { label: "Events", href: "/events" },
        { label: "Newsletters", href: "/news/newsletters-events" },
      ],
    }),
  },
  {
    id: "media",
    words: ["video", "youtube", "film", "photo", "photograph", "gallery", "picture", "image"],
    reply: () => ({ text: "See the Centre at work in photographs and films.", links: [{ label: "Photo gallery", href: "/gallery" }, { label: "Videos", href: "/videos" }] }),
  },
  {
    id: "facilities",
    words: ["farm", "greenhouse", "laboratory", "lab", "facility", "facilities", "poultry", "broiler", "enterprise", "equipment"],
    reply: () => ({
      text: "The Centre has a research and demonstration farm of nearly five hectares, a greenhouse complex, laboratory space and a poultry enterprise.",
      links: [
        { label: "Facilities", href: "/about/facilities" },
        { label: "Enterprise", href: "/enterprise-demonstration" },
      ],
    }),
  },
  {
    id: "jobs",
    words: ["job", "vacancy", "vacancies", "career", "employment", "hiring", "internship", "intern", "volunteer", "siwes"],
    reply: () => ({
      text: "Openings, internships and opportunities are announced on the Centre's news and social media channels. For specific enquiries, contact the Centre.",
      links: [
        { label: "News and events", href: "/news/newsletters-events" },
        { label: "Contact the Centre", href: "/contact" },
      ],
    }),
  },
  {
    id: "about",
    words: ["tetfund", "mandate", "mission", "vision", "established", "objective", "centre", "tcoefs"],
    phrases: ["what is tcoefs", "what does the centre do", "who are you as a centre"],
    reply: () => ({
      text: "TCoEFS is the TETFund Centre of Excellence in Food Security, established at the University of Jos by the Tertiary Education Trust Fund to advance research, postgraduate training, innovation and enterprise for food security.",
      links: [{ label: "About the Centre", href: "/about" }],
    }),
  },
];

// Conversation that is not about the Centre's work.
function smallTalk(raw: string, c: Contact): Reply | null {
  const q = raw.toLowerCase().trim().replace(/[!?.]+$/g, "");
  if (/^(hi|hello|hey|hiya|good (morning|afternoon|evening|day)|greetings|sannu|bawo|kedu)\b/.test(q) && q.split(/\s+/).length <= 4)
    return { text: "Hello! I can help with study, short courses, research, partnerships, events or how to reach the Centre. What would you like to know?" };
  if (/^(thanks|thank you|thank u|thx|ok thanks|okay thanks|great|perfect|cool)\b/.test(q))
    return { text: "You're welcome. Is there anything else you would like to know?" };
  if (/^(bye|goodbye|see you)\b/.test(q)) return { text: "Goodbye, and thank you for visiting the Centre's website." };
  if (/\b(are you (a )?(human|real|robot|bot|person|ai)|who are you|what are you|your name)\b/.test(q))
    return {
      text: "I'm the Centre's quick-answer assistant. I answer common questions from the Centre's own information. For anything else, the team is happy to help by email or phone.",
      links: [{ label: "Contact the Centre", href: "/contact" }],
    };
  if (/\bhow are you\b/.test(q)) return { text: "I'm here and ready to help. What would you like to know about the Centre?" };
  if (/\b(salary|salaries|pay|paid|age|married|wife|husband|religion|home address|house|relationship|personal)\b/.test(q))
    return {
      text: "I can't share personal information about staff. Public profiles of the Centre's people are on Our people, and for anything else please contact the Centre directly.",
      links: [
        { label: "Our people", href: "/about/leadership" },
        { label: "Contact the Centre", href: "/contact" },
      ],
    };
  void c;
  return null;
}

// "Who is Dr Deshi?" -> the staff profile, from the site's search index.
function findPerson(raw: string, index: IndexEntry[]): Reply | null {
  const words = new Set(stems(raw).filter((w) => w.length > 2 && !STOP.has(w) && !["prof", "professor", "doctor", "dr", "mr", "mrs", "ms"].includes(w)));
  if (words.size === 0) return null;
  const people = index.filter((e) => e.type === "Person");
  const scored = people
    .map((p) => {
      const nameWords = stems(p.title).filter((w) => w.length > 2 && !["prof", "assoc", "mrs"].includes(w));
      const hits = nameWords.filter((w) => words.has(w)).length;
      return { p, hits };
    })
    .filter((s) => s.hits > 0)
    .sort((a, b) => b.hits - a.hits);
  if (scored.length === 0) return null;
  const top = scored.filter((s) => s.hits === scored[0].hits).slice(0, 3);
  if (top.length === 1) {
    const { p } = top[0];
    const summary = p.text ? p.text.split(" · ").slice(0, 2).join(", ") : "member of the Centre's team";
    return { text: `${p.title}: ${summary}.`, links: [{ label: "View profile", href: p.href }] };
  }
  return { text: "I found more than one person by that name:", links: top.map(({ p }) => ({ label: p.title, href: p.href })) };
}

// Closest pages, events, people or publications for a question.
function searchSite(raw: string, index: IndexEntry[]): IndexEntry[] {
  const words = stems(raw).filter((w) => w.length > 2 && !STOP.has(w));
  if (words.length === 0) return [];
  return index
    .map((e) => {
      const title = stems(e.title);
      const body = stems(e.text);
      const score = words.reduce((s, w) => s + (title.some((t) => t.startsWith(w)) ? 3 : 0) + (body.some((t) => t.startsWith(w)) ? 1 : 0), 0);
      return { e, score };
    })
    .filter((r) => r.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((r) => r.e);
}

export function answer(raw: string, contact: Contact, index: IndexEntry[] = []): Reply {
  const question = raw.trim().slice(0, 300);
  if (!question) return { text: "Please type a question." };

  const talk = smallTalk(question, contact);
  if (talk) return talk;

  const q = ` ${question.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ")} `;
  const words = new Set(stems(question));
  let best: Intent | null = null;
  let bestScore = 0;
  for (const intent of INTENTS) {
    let score = 0;
    for (const w of intent.words) {
      if (w.includes(" ")) {
        if (q.includes(` ${w} `)) score += 2;
      } else if (words.has(stems(w)[0] ?? w)) score += 1;
    }
    for (const ph of intent.phrases ?? []) if (q.includes(` ${ph} `)) score += 2;
    if (score > bestScore) {
      best = intent;
      bestScore = score;
    }
  }

  const person = findPerson(question, index);
  // A named person wins over a general match ("Tell me about Dr Deshi").
  if (person && (!best || best.id === "people" || best.id === "about" || bestScore <= 1)) return person;
  if (best) return best.reply(contact);

  const hits = searchSite(question, index);
  if (hits.length)
    return {
      text: "I don't have a ready answer to that, but these may help:",
      links: [...hits.map((h) => ({ label: h.title.length > 60 ? `${h.title.slice(0, 57)}…` : h.title, href: h.href, external: h.external })), { label: "Ask the team", href: "/contact" }],
    };

  return {
    text: `I don't have an answer to that yet. Please email ${contact.email} or use the contact form, and the team will reply.`,
    links: [{ label: "Contact the Centre", href: "/contact" }],
  };
}

export const QUICK_QUESTIONS = ["How do I apply?", "Is the PhD open?", "Short courses", "How can we partner?", "Contact details"];
