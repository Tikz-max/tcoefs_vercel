import type React from "react";
import type { Metadata, Viewport } from "next";
import { DEFAULT_SHARE_IMAGE, SAME_AS, SITE_URL } from "@/lib/seo";
import "@fontsource-variable/open-sans/wght.css";
import "./globals.css";
import { MotionProvider } from "@/components/site/motion";
import { AskWidget } from "@/components/site/ask-widget";
import { CookieConsent } from "@/components/site/consent";
import { Translator } from "@/components/site/language-menu";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.tcoefs-unijos.org"),
  title: {
    default:
      "TETFund Centre of Excellence in Food Security | University of Jos",
    template: "%s | TCoEFS, University of Jos",
  },
  description:
    "The TETFund Centre of Excellence in Food Security (TCoEFS), University of Jos, advances climate-smart agriculture, postgraduate education, enterprise-driven demonstration, and strategic partnerships for resilient food systems.",
  icons: {
    icon: { url: "/brand/icon-64.png", sizes: "64x64", type: "image/png" },
    apple: { url: "/brand/apple-icon-180.png", sizes: "180x180" },
  },
  // Google Search Console: set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION in Vercel.
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
  openGraph: {
    type: "website",
    siteName: "TCoEFS, University of Jos",
    title: "TETFund Centre of Excellence in Food Security",
    description:
      "Research, postgraduate education, enterprise and partnerships for resilient food systems in Nigeria and across Africa.",
    locale: "en_NG",
    url: "/",
    images: [DEFAULT_SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "TETFund Centre of Excellence in Food Security",
    description:
      "Research, postgraduate education, enterprise and partnerships for resilient food systems in Nigeria and across Africa.",
    images: [DEFAULT_SHARE_IMAGE],
  },
  applicationName: "TCoEFS, University of Jos",
  category: "education",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b2a1c",
};

// Structured data so search engines can identify the Centre, its parent
// university, its funder, its social profiles and what it works on.
const organisationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["ResearchOrganization", "EducationalOrganization"],
      "@id": `${SITE_URL}/#organization`,
      name: "TETFund Centre of Excellence in Food Security",
      alternateName: ["TCoEFS", "TETFund Centre of Excellence in Food Security, University of Jos", "TCoEFS University of Jos"],
      url: SITE_URL,
      logo: `${SITE_URL}/brand/tcoefs-logo.png`,
      image: `${SITE_URL}${DEFAULT_SHARE_IMAGE}`,
      description:
        "A TETFund Centre of Excellence at the University of Jos, Nigeria, for research, postgraduate training, enterprise and partnerships in food security.",
      email: "tcoefs@unijos.edu.ng",
      telephone: "+2348034377953",
      sameAs: SAME_AS,
      contactPoint: { "@type": "ContactPoint", contactType: "General enquiries", email: "tcoefs@unijos.edu.ng", telephone: "+2348034377953", areaServed: "NG", availableLanguage: "English" },
      parentOrganization: {
        "@type": "CollegeOrUniversity",
        name: "University of Jos",
        url: "https://www.unijos.edu.ng",
      },
      funder: {
        "@type": "GovernmentOrganization",
        name: "Tertiary Education Trust Fund (TETFund)",
        url: "https://tetfund.gov.ng",
      },
      address: {
        "@type": "PostalAddress",
        streetAddress: "Naraguta Campus, University of Jos",
        addressLocality: "Jos",
        addressRegion: "Plateau State",
        addressCountry: "NG",
      },
      geo: { "@type": "GeoCoordinates", latitude: 9.964, longitude: 8.8803 },
      areaServed: ["Nigeria", "Africa"],
      knowsAbout: [
        "Food security",
        "Climate-smart agriculture",
        "Sustainable agriculture",
        "Livestock genetics and breeding",
        "Artificial insemination in sheep and goats",
        "Laparoscopic artificial insemination",
        "Embryo transfer",
        "Small ruminant production",
        "Animal nutrition",
        "Poultry production",
        "Seed systems",
        "Potato value chain",
        "Post-harvest management",
        "Agricultural economics",
        "Agricultural extension",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "TETFund Centre of Excellence in Food Security",
      alternateName: "TCoEFS",
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preconnect"
          href="https://hebbkx1anhila5yf.public.blob.vercel-storage.com"
          crossOrigin=""
        />
        <link rel="alternate" type="text/plain" title="Guide to this site for AI assistants" href="/llms.txt" />
        {/* Sections fade in with scripts; without them, show everything. */}
        <noscript>
          <style>{`[style*="opacity:0"]{opacity:1!important;transform:none!important}.fold{grid-template-rows:1fr!important;visibility:visible!important;opacity:1!important}`}</style>
        </noscript>
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organisationJsonLd),
          }}
        />
        <MotionProvider>
          {children}
          <AskWidget />
          <CookieConsent />
          <Translator />
        </MotionProvider>
      </body>
    </html>
  );
}
