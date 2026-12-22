import type { Metadata } from "next";
import { site } from "@/lib/site";

export const SITE_URL = "https://www.tcoefs-unijos.org";
export const SITE_NAME = "TCoEFS, University of Jos";
export const DEFAULT_SHARE_IMAGE = "/hero/compressed/2.jpg";

/** Social profiles of the Centre, used for `sameAs` in structured data. */
export const SAME_AS = [
  "https://www.linkedin.com/company/tetfund-centre-of-excellence-in-food-security-tcoefs-university-of-jos/",
  "https://www.facebook.com/profile.php?id=61579525078540",
  "https://www.instagram.com/tcoefs",
  "https://www.youtube.com/@TETFund_TCoEFS",
  site.blogUrl,
];

/**
 * Page title for search results, which cut off after about 60 characters:
 * the Centre and University when they fit, else the Centre alone, else the
 * page's own title (long paper titles).
 */
export function seoTitle(title: string) {
  const long = `${title} | ${SITE_NAME}`;
  if (long.length <= 62) return long;
  const short = `${title} | TCoEFS`;
  return short.length <= 66 ? short : title;
}

/** Text cut to a search result's length: at a sentence end if there is a good one, else at a word. */
export function seoDescription(text: string, max = 160) {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const head = t.slice(0, max);
  const stop = Math.max(...[". ", "? ", "! "].map((m) => head.lastIndexOf(m)));
  if (stop >= 90) return head.slice(0, stop + 1);
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.·-]+$/, "")}…`;
}

/** Contents of a <script type="application/ld+json">, safe inside HTML. */
export const ldJson = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

/**
 * Title, description, canonical URL and link preview for one page. Without
 * this a page inherits the home page's preview when it is shared, and has no
 * canonical address for search engines.
 */
export function pageMeta({
  title,
  description,
  path,
  image = DEFAULT_SHARE_IMAGE,
  keywords,
}: {
  title: string;
  description: string;
  path: string;
  /** null when the route draws its own share picture (opengraph-image.tsx). */
  image?: string | null;
  keywords?: string[];
}): Metadata {
  description = seoDescription(description);
  const images = image ? { images: [image] } : {};
  return {
    title: { absolute: seoTitle(title) },
    description,
    ...(keywords ? { keywords } : {}),
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_NG",
      url: path,
      title: `${title} | ${SITE_NAME}`,
      description,
      ...images,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      ...images,
    },
  };
}

/** BreadcrumbList for a page's trail, starting at the home page. */
export function breadcrumbJsonLd(trail: { label: string; href?: string }[], currentPath?: string) {
  const items = [{ label: "Home", href: "/" }, ...trail];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => {
      const href = c.href ?? (i === items.length - 1 ? currentPath : undefined);
      return {
        "@type": "ListItem",
        position: i + 1,
        name: c.label,
        ...(href ? { item: `${SITE_URL}${href === "/" ? "" : href}` } : {}),
      };
    }),
  };
}
