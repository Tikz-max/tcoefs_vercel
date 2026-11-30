import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { leadershipProfiles, type TeamProfile } from "@/lib/data/leadership";
import {
  groupTeam,
  rowToProfile,
  type TeamMemberRow,
  type TeamView,
} from "@/lib/team/mapping";

// Team profiles for the public pages. When the team has been imported into
// the database (admin > Team) the database is the source; otherwise, or if
// the database cannot be reached, the built-in list in lib/data/leadership.ts
// is shown so the page never breaks.

const GROUP_ORDER = [
  "Director",
  "Deputy",
  "Scientific Team",
  "Administrative & Support",
  "Developer",
];

function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) =>
        fetch(input, { ...init, next: { revalidate: 300 } } as RequestInit),
    },
  });
}

export const getTeamProfiles = cache(async (): Promise<TeamProfile[]> => {
  try {
    const db = publicClient();
    if (!db) return leadershipProfiles;
    const { data, error } = await db
      .from("team_members")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true });
    if (error || !data || data.length === 0) return leadershipProfiles;
    return (data as TeamMemberRow[])
      .map(rowToProfile)
      .map((profile, index) => ({ profile, index }))
      .sort(
        (a, b) =>
          GROUP_ORDER.indexOf(a.profile.group) - GROUP_ORDER.indexOf(b.profile.group) ||
          a.index - b.index,
      )
      .map(({ profile }) => profile);
  } catch {
    return leadershipProfiles;
  }
});

export async function getTeam(): Promise<TeamView> {
  return groupTeam(await getTeamProfiles());
}

export async function getTeamProfile(slug: string) {
  const profiles = await getTeamProfiles();
  return profiles.find((profile) => profile.slug === slug);
}
