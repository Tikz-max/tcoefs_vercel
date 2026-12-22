import { fmtState, layerById, stateBySlug } from "@/lib/data/nigeria-states";
import { OG_SIZE, shareCard } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Child stunting rate in the state, from the Nigeria Demographic and Health Survey 2023-24";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const st = stateBySlug((await params).slug);
  if (!st) return shareCard({ kicker: "Food security data", title: "Nigeria's states in numbers" });
  const stunting = layerById("stunting")!;
  const place = st.name === "Federal Capital Territory" ? "the FCT" : `${st.name} State`;
  return shareCard({
    kicker: `${st.name} in numbers`,
    figure: fmtState(stunting, stunting.v[st.iso]),
    title: `of children under five in ${place} are stunted`,
    note: "Nigeria Demographic and Health Survey 2023-24",
  });
}
