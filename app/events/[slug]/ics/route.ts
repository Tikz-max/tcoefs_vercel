import { getEvent } from "@/lib/content/events-server";
import { toICS } from "@/lib/content/calendar";

export const revalidate = 300;

/** One event as an .ics file (Apple Calendar, Outlook desktop, any calendar app). */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = await getEvent(slug);
  if (!e) return new Response("Not found", { status: 404 });
  return new Response(toICS([e], e.title), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${e.slug}.ics"`,
    },
  });
}
