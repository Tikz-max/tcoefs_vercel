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
  image?: string;
  keywords?: string[];
}): Metadata {
  return {
    title,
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
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [image],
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
