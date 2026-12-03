import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { builtInStories, rowsToStories, type Stories, type StoryRow } from "@/lib/content/stories";

/** Spotlight and news for the public pages. Never throws. */
export const getStories = cache(async (): Promise<Stories> => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return builtInStories;
  try {
    const db = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (i, init) => fetch(i, { ...init, next: { revalidate: 300 } } as RequestInit) },
    });
    const { data, error } = await db.from("stories").select("*").eq("is_published", true);
    if (error || !data) return builtInStories;
    return rowsToStories(data as StoryRow[]);
  } catch {
    return builtInStories;
  }
});
