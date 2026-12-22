// Postgraduate programmes by cluster, shown on /programmes/postgraduate and
// listed in /llms-full.txt.

export type Cluster = {
  id: string;
  number: string;
  name: string;
  focus: string;
  programmes: { title: string; degrees: string[] }[];
};

export const POSTGRADUATE_CLUSTERS: Cluster[] = [
  {
    id: "cluster-1",
    number: "01",
    name: "Environment, Disaster Risk Management and Gender",
    focus:
      "Addressing climate change, disaster resilience, and inclusive agricultural development.",
    programmes: [
      {
        title: "Climate Change & Sustainable Food Security",
        degrees: ["PGD", "MSc", "PhD"],
      },
      {
        title: "Disaster Risk Management in Agriculture & Food Security",
        degrees: ["PGD", "MSc", "PhD"],
      },
      {
        title: "Gender, Agriculture & Rural Development",
        degrees: ["PGD", "MSc", "PhD"],
      },
    ],
  },
  {
    id: "cluster-2",
    number: "02",
    name: "Agricultural Economics, Extension, Innovation and Communication",
    focus:
      "Strengthening agribusiness systems, market innovation, policy analysis, and agricultural communication.",
    programmes: [
      {
        title: "Agricultural Economics & Food Systems Innovation",
        degrees: ["MSc", "PhD"],
      },
      { title: "MBA: Agribusiness", degrees: ["MBA"] },
      {
        title: "Agricultural Communication Innovations",
        degrees: ["PGD", "MSc", "PhD"],
      },
    ],
  },
  {
    id: "cluster-3",
    number: "03",
    name: "Livestock Production and Animal Health",
    focus:
      "Advancing livestock productivity, climate resilience, and animal health systems.",
    programmes: [
      {
        title: "Livestock Science & Climate Resilience",
        degrees: ["PGD", "MSc", "PhD"],
      },
      {
        title: "Livestock Production & Animal Health",
        degrees: ["PGD", "MSc", "PhD"],
      },
    ],
  },
  {
    id: "cluster-4",
    number: "04",
    name: "Crop and Biotechnology",
    focus:
      "Enhancing crop protection, seed systems, and biotechnology-driven agricultural productivity.",
    programmes: [
      { title: "Crop Protection", degrees: ["PGD", "MSc", "PhD"] },
      { title: "Seed Science & Technology", degrees: ["PGD", "MSc", "PhD"] },
    ],
  },
];
