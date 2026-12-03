import { getEvents } from "@/lib/content/events-server";
import { toICS } from "@/lib/content/calendar";

export const revalidate = 300;

/** Every event as a calendar feed people can subscribe to; new events appear by themselves. */
export async function GET() {
  const events = await getEvents();
  return new Response(toICS(events, "TCoEFS events, University of Jos"), {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'inline; filename="tcoefs-events.ics"' },
  });
}
