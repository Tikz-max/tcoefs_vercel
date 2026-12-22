import { getPublication } from "@/lib/content/publications";
import { OG_SIZE, shareCard } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Paper title and journal, with the name of the TETFund Centre of Excellence in Food Security";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPublication((await params).slug);
  if (!p) return shareCard({ kicker: "Research repository", title: "Food security research from Nigeria" });
  return shareCard({ kicker: p.article_type ?? p.type, title: p.title, note: [p.venue, p.year].filter(Boolean).join(", ") });
}
