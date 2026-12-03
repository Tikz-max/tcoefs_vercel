import { NextResponse } from "next/server";
import { getStories } from "@/lib/content/stories-server";

export const revalidate = 300;

/** News tiles for the "Latest from the Centre" strip on inner pages. */
export async function GET() {
  const { news } = await getStories();
  return NextResponse.json({ news });
}
