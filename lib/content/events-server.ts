import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { builtInEvents, byDateDesc, rowToEvent, type CentreEvent, type EventRow } from "@/lib/content/events";

// Events for the public pages: from the database once events have been
// imported in Admin > Events, otherwise the built-in list. Never throws.

function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (i, init) => fetch(i, { ...init, next: { revalidate: 300 } } as RequestInit) },
  });
}

export const getEvents = cache(async (): Promise<CentreEvent[]> => {
  try {
    const db = publicClient();
    if (!db) return [...builtInEvents].sort(byDateDesc);
    const { data, error } = await db.from("events").select("*").eq("is_published", true);
    if (error || !data || data.length === 0) return [...builtInEvents].sort(byDateDesc);
    return (data as EventRow[]).map(rowToEvent).sort(byDateDesc);
  } catch {
    return [...builtInEvents].sort(byDateDesc);
  }
});

export async function getEvent(slug: string) {
  return (await getEvents()).find((e) => e.slug === slug);
}
