// Questions about the Centre, shown on /about and /faq. No imports: the
// About page's client component uses this file.

export type Faq = { question: string; answer: string; points?: string[]; links?: { label: string; href: string }[] };

export const ABOUT_FAQS: Faq[] = [
  {
    question:
      "What is the TETFund Centre of Excellence in Food Security (TCoEFS)?",
    answer:
      "The TCoEFS is a specialised Centre established at the University of Jos through the Tertiary Education Trust Fund (TETFund). Its mandate is to advance research, training, innovation, and policy development in food security, with a focus on sustainable agricultural practices and institutional capacity building.",
  },
  {
    question: "What are the main objectives of the Centre?",
    answer: "The Centre is designed to:",
    points: [
      "Promote world-class research in food security and agriculture.",
      "Build capacity through postgraduate training and staff development.",
      "Drive innovation and knowledge transfer in agriculture and related sectors.",
      "Foster partnerships with government, industry, and development agencies.",
      "Support evidence-based policy for sustainable food systems.",
    ],
  },
  {
    question: "Who can participate in the Centre's programmes?",
    answer: "Participation is open to:",
    points: [
      "Postgraduate students and researchers in agriculture, food security, and related disciplines.",
      "Academic staff and institutional partners seeking capacity development.",
      "Policymakers, industry stakeholders, and NGOs interested in agricultural innovation.",
      "Local communities and farmer organisations through outreach and training programmes.",
    ],
  },
  {
    question: "What training opportunities does the Centre offer?",
    answer: "The TCoEFS offers:",
    points: [
      "Postgraduate programmes: Master's (MSc) programmes are running; PhD programmes open once accredited.",
      "Short-term training courses and workshops on food security, innovation, and sustainable agriculture.",
      "Capacity-building sessions for staff, industry stakeholders, and policymakers.",
      "Farmer-focused training through demonstration plots and Farmer Field Business Schools (FFBS).",
    ],
  },
  {
    question: "How does the Centre collaborate with industry and stakeholders?",
    answer:
      "The Centre actively fosters partnerships with industry players, research institutions, NGOs, and government agencies. These collaborations focus on:",
    points: [
      "Joint research projects.",
      "Innovation and entrepreneurship programmes.",
      "Policy engagement and advocacy.",
      "Technology transfer and commercialisation of research outputs.",
    ],
  },
  {
    question: "How is the Centre contributing to national development?",
    answer: "TCoEFS contributes to Nigeria's food security agenda by:",
    points: [
      "Developing human capital through advanced training.",
      "Strengthening agricultural value chains.",
      "Promoting climate-smart and regenerative agricultural practices.",
      "Influencing agricultural policies that improve productivity, resilience, and sustainability.",
    ],
  },
  {
    question: "Can external organisations partner with the Centre?",
    answer:
      "Yes. The Centre welcomes collaborations with universities, development partners, private sector organisations, and donor agencies. Partnerships are structured to promote innovation, research, and capacity building in food systems.",
  },
  {
    question: "How can students apply for programmes at the Centre?",
    answer:
      "Admission into postgraduate programmes is managed through the University of Jos. Applicants can visit the University's admission portal or contact the Centre directly for programme details, eligibility, and application guidelines.",
  },
  {
    question: "How is the Centre funded?",
    answer:
      "The Centre is primarily funded by the Tertiary Education Trust Fund (TETFund), with additional support from external partners, research grants, and collaborative projects.",
  },
];
