import type { MetadataRoute } from "next";

const PRIVATE = ["/admin", "/login", "/api/", "/auth/", "/unauthorized", "/unsubscribe"];

// Assistants and answer engines, named so that their operators can see they
// are welcome to read and cite the site. A crawler obeys only the group that
// names it, so the private paths are repeated.
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: AI_CRAWLERS, allow: "/", disallow: PRIVATE },
    ],
    sitemap: "https://www.tcoefs-unijos.org/sitemap.xml",
  };
}
