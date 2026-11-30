// Converts between the database row and the profile shape the pages use.
// Shared by the public pages (server) and the admin (browser).
import {
  TEAM_GROUPS,
  type ProfileLink,
  type Publication,
  type TeamGroup,
  type TeamProfile,
} from "@/lib/data/leadership";

export type TeamMemberRow = {
  id: string;
  slug: string;
  name: string;
  role: string;
  group_name: TeamGroup;
  specialization: string;
  institution: string | null;
  image_url: string | null;
  image_position: string | null;
  featured_summary: string | null;
  profile_summary: string[];
  qualifications: string[];
  research_interests: string[];
  role_at_centre: string | null;
  email: string | null;
  phone: string | null;
  google_scholar: string | null;
  links: ProfileLink[];
  publications: Publication[];
  display_order: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
  updated_by?: string | null;
};

export type TeamMemberInput = Omit<
  TeamMemberRow,
  "id" | "created_at" | "updated_at" | "updated_by"
>;

const list = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);
const opt = (value: string | null | undefined) =>
  value && value.trim() ? value.trim() : undefined;

export function rowToProfile(row: TeamMemberRow): TeamProfile {
  const group = TEAM_GROUPS.includes(row.group_name) ? row.group_name : "Scientific Team";
  const profile: TeamProfile = {
    slug: row.slug,
    name: row.name,
    role: row.role,
    group,
    specialization: row.specialization ?? "",
    institution: opt(row.institution),
    image: opt(row.image_url),
    imagePosition: opt(row.image_position),
    featuredSummary: opt(row.featured_summary),
    profileSummary: list<string>(row.profile_summary).filter(Boolean),
    qualifications: list<string>(row.qualifications).filter(Boolean),
    researchInterests: list<string>(row.research_interests).filter(Boolean),
    roleAtCentre: opt(row.role_at_centre),
    email: opt(row.email),
    phone: opt(row.phone),
    googleScholar: opt(row.google_scholar),
    links: list<ProfileLink>(row.links).filter((l) => l?.url),
    publications: list<Publication>(row.publications).filter((p) => p?.title || p?.url),
  };
  return profile;
}

export function profileToInput(
  profile: TeamProfile,
  order: number,
  isPublished = true,
): TeamMemberInput {
  return {
    slug: profile.slug,
    name: profile.name,
    role: profile.role,
    group_name: profile.group,
    specialization: profile.specialization ?? "",
    institution: profile.institution ?? null,
    image_url: profile.image ?? null,
    image_position: profile.imagePosition ?? null,
    featured_summary: profile.featuredSummary ?? null,
    profile_summary: profile.profileSummary ?? [],
    qualifications: profile.qualifications ?? [],
    research_interests: profile.researchInterests ?? [],
    role_at_centre: profile.roleAtCentre ?? null,
    email: profile.email ?? null,
    phone: profile.phone ?? null,
    google_scholar: profile.googleScholar ?? null,
    links: profile.links ?? [],
    publications: profile.publications ?? [],
    display_order: order,
    is_published: isPublished,
  };
}

/** "Dr. Jane A. Doe" -> "jane-a-doe" */
export function slugify(name: string) {
  return name
    .replace(/^(Assoc\.?\s*Prof\.?|Prof\.?|Dr\.?|Mr\.?|Mrs\.?|Ms\.?|Engr\.?)\s+/i, "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export type TeamView = {
  director: TeamProfile | null;
  deputies: TeamProfile[];
  scientificTeam: TeamProfile[];
  supportTeam: TeamProfile[];
  all: TeamProfile[];
};

/** Splits an ordered list of profiles into the sections the site shows. */
export function groupTeam(profiles: TeamProfile[]): TeamView {
  return {
    director: profiles.find((p) => p.group === "Director") ?? null,
    deputies: profiles.filter((p) => p.group === "Deputy"),
    scientificTeam: profiles.filter((p) => p.group === "Scientific Team"),
    supportTeam: profiles.filter(
      (p) => p.group === "Administrative & Support" || p.group === "Developer",
    ),
    all: profiles,
  };
}
