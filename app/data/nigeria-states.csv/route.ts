import { statesCsv } from "@/lib/data/states-csv";

export const dynamic = "force-static";

/** The state figures as a file with a permanent address, for data search engines and scripts. */
export function GET() {
  return new Response(statesCsv(), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'inline; filename="nigeria-states-food-security-tcoefs.csv"',
    },
  });
}
