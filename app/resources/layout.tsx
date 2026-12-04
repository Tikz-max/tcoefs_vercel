import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  path: "/resources",
  title: "Resources and Downloads",
  description:
    "Reports, guides, training materials and documents from the TETFund Centre of Excellence in Food Security, University of Jos, free to download.",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
