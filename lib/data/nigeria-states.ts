// Nigeria's 36 states and the FCT, with state-level food security figures.
// Generated from checked open sources; see SOURCES for citations and licences.
// Values are keyed by ISO 3166-2 code (NG-PL is Plateau).

export type Zone = "North Central" | "North East" | "North West" | "South East" | "South South" | "South West";
export type NgState = { iso: string; name: string; slug: string; zone: Zone; capital: string };
export type SourceKey = "ch" | "ndhs" | "mpi" | "nbs" | "diet" | "pop";
export type StateLayer = {
  id: string;
  short: string;
  title: string;
  unit: "%" | "people" | "naira a day";
  format: "pct" | "count" | "naira";
  year: string;
  source: SourceKey;
  /** Which end of the scale is the worse one, for ranking words. */
  worse: "high" | null;
  what: string;
  v: Record<string, number>;
  /** An earlier survey of the same measure */
  prev?: { year: string; v: Record<string, number> };
  /** A published projection of the same measure */
  next?: { year: string; v: Record<string, number> };
};

export const ZONES: Zone[] = ["North Central", "North East", "North West", "South East", "South South", "South West"];

/** The Centre's home state. */
export const HOME_STATE = "NG-PL";

export const STATES: NgState[] = [
  {
    "iso": "NG-AB",
    "name": "Abia",
    "slug": "abia",
    "zone": "South East",
    "capital": "Umuahia"
  },
  {
    "iso": "NG-AD",
    "name": "Adamawa",
    "slug": "adamawa",
    "zone": "North East",
    "capital": "Yola"
  },
  {
    "iso": "NG-AK",
    "name": "Akwa Ibom",
    "slug": "akwa-ibom",
    "zone": "South South",
    "capital": "Uyo"
  },
  {
    "iso": "NG-AN",
    "name": "Anambra",
    "slug": "anambra",
    "zone": "South East",
    "capital": "Awka"
  },
  {
    "iso": "NG-BA",
    "name": "Bauchi",
    "slug": "bauchi",
    "zone": "North East",
    "capital": "Bauchi"
  },
  {
    "iso": "NG-BY",
    "name": "Bayelsa",
    "slug": "bayelsa",
    "zone": "South South",
    "capital": "Yenagoa"
  },
  {
    "iso": "NG-BE",
    "name": "Benue",
    "slug": "benue",
    "zone": "North Central",
    "capital": "Makurdi"
  },
  {
    "iso": "NG-BO",
    "name": "Borno",
    "slug": "borno",
    "zone": "North East",
    "capital": "Maiduguri"
  },
  {
    "iso": "NG-CR",
    "name": "Cross River",
    "slug": "cross-river",
    "zone": "South South",
    "capital": "Calabar"
  },
  {
    "iso": "NG-DE",
    "name": "Delta",
    "slug": "delta",
    "zone": "South South",
    "capital": "Asaba"
  },
  {
    "iso": "NG-EB",
    "name": "Ebonyi",
    "slug": "ebonyi",
    "zone": "South East",
    "capital": "Abakaliki"
  },
  {
    "iso": "NG-ED",
    "name": "Edo",
    "slug": "edo",
    "zone": "South South",
    "capital": "Benin City"
  },
  {
    "iso": "NG-EK",
    "name": "Ekiti",
    "slug": "ekiti",
    "zone": "South West",
    "capital": "Ado-Ekiti"
  },
  {
    "iso": "NG-EN",
    "name": "Enugu",
    "slug": "enugu",
    "zone": "South East",
    "capital": "Enugu"
  },
  {
    "iso": "NG-FC",
    "name": "Federal Capital Territory",
    "slug": "federal-capital-territory",
    "zone": "North Central",
    "capital": "Abuja"
  },
  {
    "iso": "NG-GO",
    "name": "Gombe",
    "slug": "gombe",
    "zone": "North East",
    "capital": "Gombe"
  },
  {
    "iso": "NG-IM",
    "name": "Imo",
    "slug": "imo",
    "zone": "South East",
    "capital": "Owerri"
  },
  {
    "iso": "NG-JI",
    "name": "Jigawa",
    "slug": "jigawa",
    "zone": "North West",
    "capital": "Dutse"
  },
  {
    "iso": "NG-KD",
    "name": "Kaduna",
    "slug": "kaduna",
    "zone": "North West",
    "capital": "Kaduna"
  },
  {
    "iso": "NG-KN",
    "name": "Kano",
    "slug": "kano",
    "zone": "North West",
    "capital": "Kano"
  },
  {
    "iso": "NG-KT",
    "name": "Katsina",
    "slug": "katsina",
    "zone": "North West",
    "capital": "Katsina"
  },
  {
    "iso": "NG-KE",
    "name": "Kebbi",
    "slug": "kebbi",
    "zone": "North West",
    "capital": "Birnin Kebbi"
  },
  {
    "iso": "NG-KO",
    "name": "Kogi",
    "slug": "kogi",
    "zone": "North Central",
    "capital": "Lokoja"
  },
  {
    "iso": "NG-KW",
    "name": "Kwara",
    "slug": "kwara",
    "zone": "North Central",
    "capital": "Ilorin"
  },
  {
    "iso": "NG-LA",
    "name": "Lagos",
    "slug": "lagos",
    "zone": "South West",
    "capital": "Ikeja"
  },
  {
    "iso": "NG-NA",
    "name": "Nasarawa",
    "slug": "nasarawa",
    "zone": "North Central",
    "capital": "Lafia"
  },
  {
    "iso": "NG-NI",
    "name": "Niger",
    "slug": "niger",
    "zone": "North Central",
    "capital": "Minna"
  },
  {
    "iso": "NG-OG",
    "name": "Ogun",
    "slug": "ogun",
    "zone": "South West",
    "capital": "Abeokuta"
  },
  {
    "iso": "NG-ON",
    "name": "Ondo",
    "slug": "ondo",
    "zone": "South West",
    "capital": "Akure"
  },
  {
    "iso": "NG-OS",
    "name": "Osun",
    "slug": "osun",
    "zone": "South West",
    "capital": "Osogbo"
  },
  {
    "iso": "NG-OY",
    "name": "Oyo",
    "slug": "oyo",
    "zone": "South West",
    "capital": "Ibadan"
  },
  {
    "iso": "NG-PL",
    "name": "Plateau",
    "slug": "plateau",
    "zone": "North Central",
    "capital": "Jos"
  },
  {
    "iso": "NG-RI",
    "name": "Rivers",
    "slug": "rivers",
    "zone": "South South",
    "capital": "Port Harcourt"
  },
  {
    "iso": "NG-SO",
    "name": "Sokoto",
    "slug": "sokoto",
    "zone": "North West",
    "capital": "Sokoto"
  },
  {
    "iso": "NG-TA",
    "name": "Taraba",
    "slug": "taraba",
    "zone": "North East",
    "capital": "Jalingo"
  },
  {
    "iso": "NG-YO",
    "name": "Yobe",
    "slug": "yobe",
    "zone": "North East",
    "capital": "Damaturu"
  },
  {
    "iso": "NG-ZA",
    "name": "Zamfara",
    "slug": "zamfara",
    "zone": "North West",
    "capital": "Gusau"
  }
];

export const STATE_LAYERS: StateLayer[] = [
  {
    "id": "hunger-crisis",
    "short": "Hunger now",
    "title": "People in food crisis",
    "unit": "%",
    "format": "pct",
    "year": "October to December 2026",
    "source": "ch",
    "worse": "high",
    "what": "Share of people in crisis or worse (phases 3 to 5 on the Cadre Harmonisé scale): they cannot meet their food needs without skipping meals or selling what they live by. Displaced people are included. The analysis covered 26 states and the FCT.",
    "v": {
      "NG-AB": 11.9,
      "NG-AD": 15.7,
      "NG-BA": 9.9,
      "NG-BE": 12.4,
      "NG-BO": 28.7,
      "NG-CR": 7.1,
      "NG-ED": 10.6,
      "NG-EN": 7.0,
      "NG-FC": 11.8,
      "NG-GO": 12.3,
      "NG-JI": 5.6,
      "NG-KD": 17.2,
      "NG-KE": 11.5,
      "NG-KN": 12.1,
      "NG-KO": 10.2,
      "NG-KT": 16.9,
      "NG-KW": 14.8,
      "NG-LA": 8.4,
      "NG-NA": 11.7,
      "NG-NI": 13.0,
      "NG-OG": 9.6,
      "NG-PL": 12.6,
      "NG-RI": 8.8,
      "NG-SO": 19.7,
      "NG-TA": 12.2,
      "NG-YO": 21.7,
      "NG-ZA": 19.0
    },
    "next": { "year": "June to August 2027", "v": {
      "NG-AB": 14.9,
      "NG-AD": 19.4,
      "NG-BA": 12.2,
      "NG-BE": 15.4,
      "NG-BO": 35.8,
      "NG-CR": 9.6,
      "NG-ED": 12.5,
      "NG-EN": 8.7,
      "NG-FC": 13.8,
      "NG-GO": 14.3,
      "NG-JI": 7.5,
      "NG-KD": 21.2,
      "NG-KE": 14.9,
      "NG-KN": 14.3,
      "NG-KO": 12.8,
      "NG-KT": 20.9,
      "NG-KW": 17.9,
      "NG-LA": 10.8,
      "NG-NA": 14.7,
      "NG-NI": 16.0,
      "NG-OG": 12.6,
      "NG-PL": 14.6,
      "NG-RI": 11.8,
      "NG-SO": 25.2,
      "NG-TA": 14.6,
      "NG-YO": 26.9,
      "NG-ZA": 25.7
    } }
  },
  {
    "id": "hunger-people",
    "short": "People in food crisis",
    "title": "Number of people in food crisis",
    "unit": "people",
    "format": "count",
    "year": "October to December 2026",
    "source": "ch",
    "worse": "high",
    "what": "Number of people in crisis or worse (phases 3 to 5 on the Cadre Harmonisé scale): they cannot meet their food needs without skipping meals or selling what they live by. Displaced people are included. The analysis covered 26 states and the FCT.",
    "v": {
      "NG-AB": 668504,
      "NG-AD": 889236,
      "NG-BA": 872609,
      "NG-BE": 957870,
      "NG-BO": 2215127,
      "NG-CR": 382687,
      "NG-ED": 652260,
      "NG-EN": 412735,
      "NG-FC": 769667,
      "NG-GO": 493657,
      "NG-JI": 483569,
      "NG-KD": 1875909,
      "NG-KE": 661428,
      "NG-KN": 2117549,
      "NG-KO": 505587,
      "NG-KT": 1686105,
      "NG-KW": 585486,
      "NG-LA": 2766790,
      "NG-NA": 306704,
      "NG-NI": 969245,
      "NG-OG": 849771,
      "NG-PL": 661291,
      "NG-RI": 847273,
      "NG-SO": 1353027,
      "NG-TA": 486957,
      "NG-YO": 1176471,
      "NG-ZA": 1165288
    },
    "next": { "year": "June to August 2027", "v": {
      "NG-AB": 836460,
      "NG-AD": 1103948,
      "NG-BA": 1076486,
      "NG-BE": 1191562,
      "NG-BO": 2760991,
      "NG-CR": 511769,
      "NG-ED": 768016,
      "NG-EN": 508060,
      "NG-FC": 896292,
      "NG-GO": 574078,
      "NG-JI": 652609,
      "NG-KD": 2311382,
      "NG-KE": 852557,
      "NG-KN": 2511420,
      "NG-KO": 635110,
      "NG-KT": 2081676,
      "NG-KW": 707161,
      "NG-LA": 3563766,
      "NG-NA": 385350,
      "NG-NI": 1196830,
      "NG-OG": 1114496,
      "NG-PL": 766230,
      "NG-RI": 1135265,
      "NG-SO": 1729605,
      "NG-TA": 582476,
      "NG-YO": 1470159,
      "NG-ZA": 1578650
    } }
  },
  {
    "id": "stunting",
    "short": "Stunting",
    "title": "Stunted children under 5",
    "unit": "%",
    "format": "pct",
    "year": "2023-24",
    "source": "ndhs",
    "worse": "high",
    "what": "Share of children under five who are too short for their age (height-for-age below -2 SD), a sign of long-term undernutrition.",
    "v": {
      "NG-AB": 20.2,
      "NG-FC": 16.3,
      "NG-AD": 48.6,
      "NG-AK": 24.1,
      "NG-AN": 12.9,
      "NG-BA": 61.7,
      "NG-BY": 27.6,
      "NG-BE": 25.3,
      "NG-BO": 40.9,
      "NG-CR": 21.0,
      "NG-DE": 20.0,
      "NG-EB": 31.6,
      "NG-ED": 13.6,
      "NG-EK": 17.1,
      "NG-EN": 15.2,
      "NG-GO": 50.6,
      "NG-IM": 17.3,
      "NG-JI": 55.7,
      "NG-KD": 40.7,
      "NG-KN": 51.9,
      "NG-KT": 64.6,
      "NG-KE": 60.0,
      "NG-KO": 34.6,
      "NG-KW": 40.8,
      "NG-LA": 17.3,
      "NG-NA": 35.0,
      "NG-NI": 43.9,
      "NG-OG": 17.7,
      "NG-ON": 23.2,
      "NG-OS": 30.5,
      "NG-OY": 23.1,
      "NG-PL": 46.4,
      "NG-RI": 12.3,
      "NG-SO": 42.8,
      "NG-TA": 45.6,
      "NG-YO": 54.5,
      "NG-ZA": 64.2
    },
    "prev": {
      "year": "2018",
      "v": {
        "NG-AB": 22.2,
        "NG-FC": 21.2,
        "NG-AD": 39.7,
        "NG-AK": 19.6,
        "NG-AN": 14.0,
        "NG-BA": 54.7,
        "NG-BY": 24.9,
        "NG-BE": 20.8,
        "NG-BO": 45.1,
        "NG-CR": 22.9,
        "NG-DE": 23.7,
        "NG-EB": 25.2,
        "NG-ED": 16.0,
        "NG-EK": 22.1,
        "NG-EN": 14.8,
        "NG-GO": 51.2,
        "NG-IM": 17.6,
        "NG-JI": 64.0,
        "NG-KD": 48.1,
        "NG-KN": 56.9,
        "NG-KT": 60.5,
        "NG-KE": 66.1,
        "NG-KO": 20.0,
        "NG-KW": 32.9,
        "NG-LA": 17.2,
        "NG-NA": 31.4,
        "NG-NI": 28.2,
        "NG-OG": 26.6,
        "NG-ON": 20.4,
        "NG-OS": 23.7,
        "NG-OY": 34.5,
        "NG-PL": 44.7,
        "NG-RI": 16.8,
        "NG-SO": 54.8,
        "NG-TA": 41.9,
        "NG-YO": 57.2,
        "NG-ZA": 50.8
      }
    }
  },
  {
    "id": "wasting",
    "short": "Wasting",
    "title": "Wasted children under 5",
    "unit": "%",
    "format": "pct",
    "year": "2023-24",
    "source": "ndhs",
    "worse": "high",
    "what": "Share of children under five who are too thin for their height (weight-for-height below -2 SD), a sign of recent, acute undernutrition.",
    "v": {
      "NG-AB": 8.2,
      "NG-FC": 7.0,
      "NG-AD": 7.0,
      "NG-AK": 11.8,
      "NG-AN": 9.8,
      "NG-BA": 5.2,
      "NG-BY": 8.9,
      "NG-BE": 6.7,
      "NG-BO": 10.3,
      "NG-CR": 5.6,
      "NG-DE": 15.1,
      "NG-EB": 6.5,
      "NG-ED": 8.0,
      "NG-EK": 5.0,
      "NG-EN": 3.9,
      "NG-GO": 8.8,
      "NG-IM": 7.1,
      "NG-JI": 13.2,
      "NG-KD": 5.9,
      "NG-KN": 10.4,
      "NG-KT": 6.7,
      "NG-KE": 9.6,
      "NG-KO": 5.9,
      "NG-KW": 6.1,
      "NG-LA": 6.0,
      "NG-NA": 9.6,
      "NG-NI": 5.8,
      "NG-OG": 13.4,
      "NG-ON": 10.2,
      "NG-OS": 11.8,
      "NG-OY": 14.4,
      "NG-PL": 4.8,
      "NG-RI": 12.7,
      "NG-SO": 6.0,
      "NG-TA": 9.5,
      "NG-YO": 10.1,
      "NG-ZA": 5.3
    }
  },
  {
    "id": "underweight",
    "short": "Underweight",
    "title": "Underweight children under 5",
    "unit": "%",
    "format": "pct",
    "year": "2023-24",
    "source": "ndhs",
    "worse": "high",
    "what": "Share of children under five whose weight is low for their age (weight-for-age below -2 SD).",
    "v": {
      "NG-AB": 16.3,
      "NG-FC": 13.7,
      "NG-AD": 32.5,
      "NG-AK": 22.6,
      "NG-AN": 13.0,
      "NG-BA": 33.4,
      "NG-BY": 23.0,
      "NG-BE": 13.4,
      "NG-BO": 28.1,
      "NG-CR": 16.0,
      "NG-DE": 19.6,
      "NG-EB": 22.4,
      "NG-ED": 13.0,
      "NG-EK": 16.9,
      "NG-EN": 8.2,
      "NG-GO": 38.6,
      "NG-IM": 15.8,
      "NG-JI": 41.9,
      "NG-KD": 24.7,
      "NG-KN": 38.4,
      "NG-KT": 26.8,
      "NG-KE": 40.6,
      "NG-KO": 21.1,
      "NG-KW": 24.5,
      "NG-LA": 14.3,
      "NG-NA": 22.9,
      "NG-NI": 23.7,
      "NG-OG": 23.8,
      "NG-ON": 17.8,
      "NG-OS": 27.9,
      "NG-OY": 26.1,
      "NG-PL": 22.8,
      "NG-RI": 13.0,
      "NG-SO": 24.9,
      "NG-TA": 31.4,
      "NG-YO": 38.8,
      "NG-ZA": 44.3
    }
  },
  {
    "id": "severe-stunting",
    "short": "Severe stunting",
    "title": "Severely stunted children under 5",
    "unit": "%",
    "format": "pct",
    "year": "2023-24",
    "source": "ndhs",
    "worse": "high",
    "what": "Share of children under five whose height-for-age is below -3 SD.",
    "v": {
      "NG-AB": 7.0,
      "NG-FC": 3.9,
      "NG-AD": 26.7,
      "NG-AK": 9.0,
      "NG-AN": 5.8,
      "NG-BA": 32.3,
      "NG-BY": 10.6,
      "NG-BE": 9.6,
      "NG-BO": 23.4,
      "NG-CR": 5.1,
      "NG-DE": 2.9,
      "NG-EB": 10.2,
      "NG-ED": 3.6,
      "NG-EK": 4.8,
      "NG-EN": 4.2,
      "NG-GO": 25.0,
      "NG-IM": 3.9,
      "NG-JI": 31.9,
      "NG-KD": 16.8,
      "NG-KN": 29.4,
      "NG-KT": 32.6,
      "NG-KE": 35.2,
      "NG-KO": 15.2,
      "NG-KW": 18.0,
      "NG-LA": 2.1,
      "NG-NA": 13.6,
      "NG-NI": 17.2,
      "NG-OG": 6.1,
      "NG-ON": 12.3,
      "NG-OS": 8.8,
      "NG-OY": 7.9,
      "NG-PL": 19.8,
      "NG-RI": 2.2,
      "NG-SO": 14.8,
      "NG-TA": 20.8,
      "NG-YO": 25.2,
      "NG-ZA": 39.2
    }
  },
  {
    "id": "mpi",
    "short": "Poverty (MPI)",
    "title": "People in multidimensional poverty",
    "unit": "%",
    "format": "pct",
    "year": "2021",
    "source": "mpi",
    "worse": "high",
    "what": "Share of people deprived in at least a third of weighted indicators of health, education and living standards (global Multidimensional Poverty Index headcount).",
    "v": {
      "NG-AB": 9.4,
      "NG-FC": 10.2,
      "NG-AD": 39.1,
      "NG-AK": 9.8,
      "NG-AN": 2.0,
      "NG-BA": 75.4,
      "NG-BY": 14.0,
      "NG-BE": 27.0,
      "NG-BO": 53.9,
      "NG-CR": 19.1,
      "NG-DE": 11.8,
      "NG-EB": 8.0,
      "NG-ED": 8.3,
      "NG-EK": 12.5,
      "NG-EN": 6.9,
      "NG-GO": 61.3,
      "NG-IM": 4.6,
      "NG-JI": 74.8,
      "NG-KD": 34.1,
      "NG-KN": 45.1,
      "NG-KT": 61.1,
      "NG-KE": 73.8,
      "NG-KO": 14.0,
      "NG-KW": 20.2,
      "NG-LA": 1.1,
      "NG-NA": 40.6,
      "NG-NI": 44.6,
      "NG-OG": 19.9,
      "NG-ON": 14.4,
      "NG-OS": 7.5,
      "NG-OY": 17.4,
      "NG-PL": 42.5,
      "NG-RI": 8.4,
      "NG-SO": 70.7,
      "NG-TA": 56.7,
      "NG-YO": 63.0,
      "NG-ZA": 71.9
    }
  },
  {
    "id": "severe-mpi",
    "short": "Severe poverty (MPI)",
    "title": "People in severe multidimensional poverty",
    "unit": "%",
    "format": "pct",
    "year": "2021",
    "source": "mpi",
    "worse": "high",
    "what": "Share of people deprived in at least half of the weighted indicators of the global MPI.",
    "v": {
      "NG-AB": 3.4,
      "NG-FC": 2.0,
      "NG-AD": 15.2,
      "NG-AK": 3.6,
      "NG-AN": 0.6,
      "NG-BA": 50.8,
      "NG-BY": 6.0,
      "NG-BE": 7.7,
      "NG-BO": 31.1,
      "NG-CR": 3.9,
      "NG-DE": 3.1,
      "NG-EB": 1.1,
      "NG-ED": 1.7,
      "NG-EK": 3.5,
      "NG-EN": 2.4,
      "NG-GO": 40.2,
      "NG-IM": 0.3,
      "NG-JI": 52.0,
      "NG-KD": 14.7,
      "NG-KN": 26.7,
      "NG-KT": 35.2,
      "NG-KE": 52.8,
      "NG-KO": 5.7,
      "NG-KW": 8.1,
      "NG-LA": 0.2,
      "NG-NA": 15.7,
      "NG-NI": 22.8,
      "NG-OG": 6.9,
      "NG-ON": 4.2,
      "NG-OS": 1.6,
      "NG-OY": 6.3,
      "NG-PL": 16.3,
      "NG-RI": 1.4,
      "NG-SO": 51.4,
      "NG-TA": 25.4,
      "NG-YO": 43.6,
      "NG-ZA": 44.7
    }
  },
  {
    "id": "food-inflation",
    "short": "Food inflation",
    "title": "Food inflation, year on year",
    "unit": "%",
    "format": "pct",
    "year": "November 2026",
    "source": "nbs",
    "worse": "high",
    "what": "Change in food prices over twelve months. NBS notes that state rates rest on different price weights, so compare them with care.",
    "v": {
      "NG-AB": 21.55,
      "NG-AD": 28.72,
      "NG-AK": 17.37,
      "NG-AN": 26.52,
      "NG-BA": 10.43,
      "NG-BY": 17.38,
      "NG-BE": 22.69,
      "NG-BO": 20.28,
      "NG-CR": 12.76,
      "NG-DE": 14.33,
      "NG-EB": 27.01,
      "NG-ED": 13.57,
      "NG-EK": 22.62,
      "NG-EN": 23.54,
      "NG-FC": 22.67,
      "NG-GO": 17.87,
      "NG-IM": 26.68,
      "NG-JI": 8.91,
      "NG-KD": 18.96,
      "NG-KN": 9.15,
      "NG-KT": 15.34,
      "NG-KE": 13.31,
      "NG-KO": 18.57,
      "NG-KW": 23.92,
      "NG-LA": 22.27,
      "NG-NA": 19.56,
      "NG-NI": 18.25,
      "NG-OG": 14.73,
      "NG-ON": 17.05,
      "NG-OS": 14.96,
      "NG-OY": 20.05,
      "NG-PL": 21.97,
      "NG-RI": 14.83,
      "NG-SO": 10.53,
      "NG-TA": 21.4,
      "NG-YO": 21.53,
      "NG-ZA": 19.86
    },
    "prev": { "year": "October 2026", "v": {
      "NG-AB": 24.22,
      "NG-FC": 15.7,
      "NG-AD": 16.44,
      "NG-AK": 21.56,
      "NG-AN": 22.23,
      "NG-BA": 8.19,
      "NG-BY": 7.11,
      "NG-BE": 15.2,
      "NG-BO": 16.68,
      "NG-CR": 16.29,
      "NG-DE": 23.91,
      "NG-EB": 27.96,
      "NG-ED": 21.52,
      "NG-EK": 20.61,
      "NG-EN": 23.48,
      "NG-GO": 18.74,
      "NG-IM": 29.75,
      "NG-JI": 19.47,
      "NG-KD": 20.32,
      "NG-KN": 7.13,
      "NG-KT": 19.93,
      "NG-KE": 22.21,
      "NG-KO": 13.81,
      "NG-KW": 13.65,
      "NG-LA": 31.43,
      "NG-NA": 3.7,
      "NG-NI": 15.78,
      "NG-OG": 22.47,
      "NG-ON": 31.74,
      "NG-OS": 18.0,
      "NG-OY": 28.81,
      "NG-PL": 16.56,
      "NG-RI": 25.33,
      "NG-SO": 21.4,
      "NG-TA": 8.93,
      "NG-YO": 22.26,
      "NG-ZA": 22.88
    } }
  },
  {
    "id": "diet-cost",
    "short": "Healthy diet cost",
    "title": "Cost of a healthy diet",
    "unit": "naira a day",
    "format": "naira",
    "year": "April 2026",
    "source": "diet",
    "worse": "high",
    "what": "The least an adult can spend in a day on local foods that together make a healthy diet, averaged over town and country markets.",
    "v": {
      "NG-AB": 1894.67,
      "NG-AD": 1142.67,
      "NG-AK": 1313.96,
      "NG-AN": 1698.05,
      "NG-BA": 1548.07,
      "NG-BY": 1909.35,
      "NG-BE": 1610.36,
      "NG-BO": 1383.03,
      "NG-CR": 1665.45,
      "NG-DE": 1671.68,
      "NG-EB": 1784.43,
      "NG-ED": 1613.81,
      "NG-EK": 2035.55,
      "NG-EN": 1754.87,
      "NG-FC": 1277.71,
      "NG-GO": 1437.88,
      "NG-IM": 2017.77,
      "NG-JI": 1411.78,
      "NG-KD": 1538.61,
      "NG-KN": 1501.44,
      "NG-KT": 1417.9,
      "NG-KE": 1507.07,
      "NG-KO": 1524.64,
      "NG-KW": 1692.7,
      "NG-LA": 1862.58,
      "NG-NA": 1370.78,
      "NG-NI": 1433.51,
      "NG-OG": 1656.02,
      "NG-ON": 1703.38,
      "NG-OS": 1761.58,
      "NG-OY": 1500.81,
      "NG-PL": 1470.92,
      "NG-RI": 1625.6,
      "NG-SO": 1594.56,
      "NG-TA": 1420.19,
      "NG-YO": 1558.79,
      "NG-ZA": 1498.02
    }
  },
  {
    "id": "population",
    "short": "Population",
    "title": "Population",
    "unit": "people",
    "format": "count",
    "year": "2022 projection",
    "source": "pop",
    "worse": null,
    "what": "Projected number of people living in the state in 2022.",
    "v": {
      "NG-AB": 4143093,
      "NG-FC": 3067457,
      "NG-AD": 4902055,
      "NG-AK": 4979418,
      "NG-AN": 5953517,
      "NG-BA": 8308783,
      "NG-BY": 2537375,
      "NG-BE": 6141284,
      "NG-BO": 6111462,
      "NG-CR": 4406204,
      "NG-DE": 5636145,
      "NG-EB": 3242518,
      "NG-ED": 4777042,
      "NG-EK": 3592163,
      "NG-EN": 4690053,
      "NG-GO": 3960122,
      "NG-IM": 5459337,
      "NG-JI": 7499059,
      "NG-KD": 9032181,
      "NG-KN": 15462177,
      "NG-KT": 10368483,
      "NG-KE": 5563907,
      "NG-KO": 4466801,
      "NG-KW": 3551023,
      "NG-LA": 13491804,
      "NG-NA": 2886022,
      "NG-NI": 6783325,
      "NG-OG": 6379532,
      "NG-ON": 5316603,
      "NG-OS": 4435803,
      "NG-OY": 7976081,
      "NG-PL": 4717305,
      "NG-RI": 7476805,
      "NG-SO": 6391047,
      "NG-TA": 3609843,
      "NG-YO": 3649607,
      "NG-ZA": 5833494
    }
  },
  {
    "id": "under5",
    "short": "Children under 5",
    "title": "Children under 5",
    "unit": "people",
    "format": "count",
    "year": "2022 projection",
    "source": "pop",
    "worse": null,
    "what": "Projected number of children under five in 2022.",
    "v": {
      "NG-AB": 668304,
      "NG-FC": 452243,
      "NG-AD": 832533,
      "NG-AK": 616583,
      "NG-AN": 879842,
      "NG-BA": 1553240,
      "NG-BY": 332742,
      "NG-BE": 863120,
      "NG-BO": 877655,
      "NG-CR": 517090,
      "NG-DE": 818752,
      "NG-EB": 546342,
      "NG-ED": 707702,
      "NG-EK": 533779,
      "NG-EN": 719207,
      "NG-GO": 695909,
      "NG-IM": 781855,
      "NG-JI": 1445524,
      "NG-KD": 1519610,
      "NG-KN": 2580996,
      "NG-KT": 2049534,
      "NG-KE": 1065385,
      "NG-KO": 729868,
      "NG-KW": 600253,
      "NG-LA": 1462243,
      "NG-NA": 501519,
      "NG-NI": 1097966,
      "NG-OG": 745501,
      "NG-ON": 709362,
      "NG-OS": 577918,
      "NG-OY": 1123759,
      "NG-PL": 714531,
      "NG-RI": 971782,
      "NG-SO": 1125251,
      "NG-TA": 584105,
      "NG-YO": 579653,
      "NG-ZA": 1014370
    }
  }
];

export const SOURCES: Record<SourceKey, { name: string; cite: string; href: string; licence: string }> = {
  ch: {
    name: "Cadre Harmonisé, October 2026 analysis",
    cite: "Federal Government of Nigeria with CILSS/AGRHYMET, FAO, WFP and partners. State shares are worked out by TCoEFS from the published numbers of people.",
    href: "https://agrhymet.cilss.int/wp-content/uploads/2026/10/Booklet_CH_Nigeria_nov2026.pdf",
    licence: "Official results, cited to CILSS/AGRHYMET.",
  },
  ndhs: {
    name: "Nigeria Demographic and Health Survey 2023-24 and 2018",
    cite: "National Population Commission (NPC), Federal Ministry of Health and Social Welfare and ICF. State estimates from The DHS Program Indicator Data API, ICF, funded by USAID.",
    href: "https://dhsprogram.com/pubs/pdf/PR157/PR157.pdf",
    licence: "Aggregate survey indicators, republished with citation under The DHS Program terms of use.",
  },
  mpi: {
    name: "Global Multidimensional Poverty Index",
    cite: "Alkire, S., Kanagaratnam, U. and Suppa, N., Oxford Poverty and Human Development Initiative (OPHI) and UNDP Human Development Report Office. Nigeria estimates from MICS 2021.",
    href: "https://ophi.org.uk/global-mpi",
    licence: "Reused with attribution to OPHI and UNDP. Not the same measure as the NBS Nigeria MPI 2022.",
  },
  nbs: {
    name: "CPI and Inflation Report, November 2026",
    cite: "National Bureau of Statistics (NBS), Nigeria.",
    href: "https://microdata.nigerianstat.gov.ng/index.php/catalog/154/related-materials",
    licence: "Official statistics, cited to NBS.",
  },
  diet: {
    name: "Cost of a Healthy Diet, April 2026",
    cite: "National Bureau of Statistics (NBS), Nigeria.",
    href: "https://microdata.nigerianstat.gov.ng/index.php/catalog/146/related-materials",
    licence: "Official statistics, cited to NBS.",
  },
  pop: {
    name: "Population projections 2022 (COD-PS)",
    cite: "United Nations Population Fund (UNFPA) and National Population Commission (NPC), common operational dataset on population statistics.",
    href: "https://data.humdata.org/dataset/cod-ps-nga",
    licence: "CC BY-IGO, with attribution to UNFPA and NPC.",
  },
};

export const BOUNDARIES = {
  cite: "State boundaries: geoBoundaries (Runfola et al. 2020, PLoS ONE 15(4): e0231866), from GRID3 Nigeria, simplified.",
  href: "https://www.geoboundaries.org",
  licence: "CC BY 4.0",
};

export const stateBySlug = (slug: string) => STATES.find((s) => s.slug === slug);
export const stateByIso = (iso: string) => STATES.find((s) => s.iso === iso);
export const layerById = (id: string) => STATE_LAYERS.find((l) => l.id === id);

/** Rank 1 is the highest value. */
export function rankOf(layer: StateLayer, iso: string) {
  const sorted = Object.entries(layer.v).sort((a, b) => b[1] - a[1]);
  const i = sorted.findIndex(([k]) => k === iso);
  return i < 0 ? null : { rank: i + 1, of: sorted.length };
}

export function median(values: number[]) {
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function fmtState(layer: Pick<StateLayer, "format">, v: number) {
  if (layer.format === "naira") return `₦${Math.round(v).toLocaleString("en-GB")}`;
  if (layer.format === "count") {
    if (v >= 1e6) return `${(v / 1e6).toFixed(1)} million`;
    return `${Math.round(v / 1000).toLocaleString("en-GB")} thousand`;
  }
  return `${v.toFixed(1)}%`;
}

export function fmtExact(layer: Pick<StateLayer, "format">, v: number) {
  if (layer.format === "naira") return fmtState(layer, v);
  return layer.format === "count" ? Math.round(v).toLocaleString("en-GB") : `${v.toFixed(1)}%`;
}

/**
 * People projected to be in crisis or worse each June to August, when food
 * stocks run lowest. Earlier rounds covered fewer states, so the series starts
 * at 2023. IPC and Cadre Harmonisé national totals; 2027 from the October 2026
 * round, the others from the March round of the same year.
 */
export const HUNGER_TREND: [year: number, people: number][] = [
  [2023, 24861157],
  [2024, 31758142],
  [2025, 30624465],
  [2026, 36927543],
  [2027, 33502404],
];
export const HUNGER_TREND_HREF = "https://data.humdata.org/dataset/nigeria-acute-food-insecurity-country-data";

/** NBS national average cost of a healthy diet, naira per adult per day, April 2026. */
export const NATIONAL_DIET_COST = 1589.46;
/** NBS national food inflation, year on year, November 2026. */
export const NATIONAL_FOOD_INFLATION = { rate: 17.94, month: "November 2026" };
/** NBS Selected Food Price Watch, the source of market-prices.json. */
export const MARKET_HREF = "https://microdata.nigerianstat.gov.ng/index.php/catalog/162/related-materials";
