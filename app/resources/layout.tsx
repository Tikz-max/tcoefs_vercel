import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  path: "/resources",
  title: "Resources and Downloads",
  description:
    "Training materials, slide decks, manuals and newsletters from the TETFund Centre of Excellence in Food Security, University of Jos, free to view and download.",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
