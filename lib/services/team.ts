// Admin-side editing of team profiles (runs in the browser as the signed-in
// administrator; the database only accepts changes from administrators).
import { createClient } from "@/lib/supabase/client";
import { leadershipProfiles } from "@/lib/data/leadership";
import {
  profileToInput,
  type TeamMemberInput,
  type TeamMemberRow,
} from "@/lib/team/mapping";
import { refreshPublicSite } from "@/lib/services/content";

const db = createClient();

type Result<T = undefined> = { success: boolean; error?: string; data?: T };

const refresh = () => refreshPublicSite(["/about/leadership"]);

export async function getAllTeamMembers(): Promise<{
  members: TeamMemberRow[];
  missingTable: boolean;
  error?: string;
}> {
  const { data, error } = await db
    .from("team_members")
    .select("*")
    .order("display_order", { ascending: true });
  if (error) {
    const missing = error.code === "42P01" || error.code === "PGRST205";
    if (!missing) console.error("Error loading team:", error);
    return { members: [], missingTable: missing, error: missing ? undefined : error.message };
  }
  return { members: (data ?? []) as TeamMemberRow[], missingTable: false };
}

export async function saveTeamMember(
  input: TeamMemberInput,
  id: string | null,
  updatedBy?: string,
): Promise<Result<TeamMemberRow>> {
  const payload = { ...input, updated_by: updatedBy ?? null };
  const query = id
    ? db.from("team_members").update(payload).eq("id", id)
    : db.from("team_members").insert([payload]);
  const { data, error } = await query.select().single();
  if (error) {
    const text =
      error.code === "23505"
        ? "Another profile already uses this web address (slug). Please change it."
        : error.message;
    return { success: false, error: text };
  }
  await refresh();
  return { success: true, data: data as TeamMemberRow };
}

export async function setTeamMemberPublished(
  id: string,
  isPublished: boolean,
  updatedBy?: string,
): Promise<Result> {
  const { error } = await db
    .from("team_members")
    .update({ is_published: isPublished, updated_by: updatedBy ?? null })
    .eq("id", id);
  if (error) return { success: false, error: error.message };
  await refresh();
  return { success: true };
}

export async function deleteTeamMember(id: string): Promise<Result> {
  const { error } = await db.from("team_members").delete().eq("id", id);
  if (error) return { success: false, error: error.message };
  await refresh();
  return { success: true };
}

/** Saves a new order (ids in the order they should appear). */
export async function saveTeamOrder(ids: string[]): Promise<Result> {
  const results = await Promise.all(
    ids.map((id, index) =>
      db.from("team_members").update({ display_order: index + 1 }).eq("id", id),
    ),
  );
  const failed = results.find((r) => r.error);
  if (failed?.error) return { success: false, error: failed.error.message };
  await refresh();
  return { success: true };
}

/**
 * Copies the built-in profiles (lib/data/leadership.ts) into the database.
 * Profiles whose slug is already in the database are left untouched.
 */
export async function importBuiltInTeam(
  existingSlugs: string[],
  updatedBy?: string,
): Promise<Result<{ added: number }>> {
  const have = new Set(existingSlugs);
  const start = existingSlugs.length;
  const rows = leadershipProfiles
    .filter((p) => !have.has(p.slug))
    .map((p, i) => ({
      ...profileToInput(p, start + i + 1),
      updated_by: updatedBy ?? null,
    }));
  if (rows.length === 0) return { success: true, data: { added: 0 } };
  const { error } = await db.from("team_members").insert(rows);
  if (error) return { success: false, error: error.message };
  await refresh();
  return { success: true, data: { added: rows.length } };
}
