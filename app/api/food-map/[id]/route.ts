import { NextResponse } from "next/server";
import { INDICATORS, getFoodMap } from "@/lib/data/food-security";

export const revalidate = 86400;

export function generateStaticParams() {
  return INDICATORS.map((d) => ({ id: d.id }));
}

/** Latest value for every country for one indicator, for the map view. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getFoodMap(id);
  if (!data) return NextResponse.json({ error: "Unknown indicator" }, { status: 404 });
  return NextResponse.json(data, { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
}
