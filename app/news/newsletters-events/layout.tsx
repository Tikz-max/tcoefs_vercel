import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  path: "/news/newsletters-events",
  title: "Newsletters and Events",
  description:
    "Newsletters and event updates from the TETFund Centre of Excellence in Food Security, University of Jos, Nigeria.",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
