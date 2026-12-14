// Films from the Centre's YouTube channel. The videos page also loads the
// channel's latest uploads automatically when YouTube can be reached; this
// list is what shows otherwise. Add a video by its id (the part after
// "watch?v=" or "youtu.be/").

export const YOUTUBE_CHANNEL = "https://www.youtube.com/@TETFund_TCoEFS";

export type Video = { id: string; title: string; date?: string; description?: string };

export const featuredVideos: Video[] = [
  {
    id: "E_sj7adyqgA",
    title: "Sheep & Goat Breeding and Genetics Improvement Training - Africa",
    date: "November 2026",
    description:
      "Recording of the online training organised by USLGE and presented by Reproduction Specialty Group (RSG), shared by the Centre.",
  },
  {
    id: "wKborHRNadY",
    title: "Readiness evaluation for reproductive biotechnology in sheep and goats",
    date: "November 2026",
    description:
      "Dr. Hendrik Du Toit of USLGE/RSG at the Veterinary Teaching Hospital, University of Jos.",
  },
  {
    id: "katKpm79Zus",
    title: "International Lecture on Genetics and Food Security",
    date: "2025",
    description: "Dr. Bob Weaber of Kansas State University on genetics and genomics for sustainable food systems.",
  },
];
