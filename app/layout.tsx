import type React from "react";
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/space-grotesk/wght.css";
import "@fontsource-variable/dm-sans/wght.css";
import "./globals.css";
import { MotionProvider } from "@/components/site/motion";
import { AskWidget } from "@/components/site/ask-widget";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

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
    icon: "/brand/tcoefs-logo.png",
    apple: "/brand/tcoefs-logo.png",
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
    images: ["/hero/compressed/2.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b2a1c",
};

// Structured data so search engines can identify the Centre
const organisationJsonLd = {
  "@context": "https://schema.org",
  "@type": "ResearchOrganization",
  name: "TETFund Centre of Excellence in Food Security (TCoEFS)",
  alternateName: "TCoEFS",
  url: "https://www.tcoefs-unijos.org",
  logo: "https://www.tcoefs-unijos.org/brand/tcoefs-logo.png",
  email: "tcoefs@unijos.edu.ng",
  telephone: "+2348034377953",
  parentOrganization: {
    "@type": "CollegeOrUniversity",
    name: "University of Jos",
  },
  address: {
    "@type": "PostalAddress",
    streetAddress: "University of Jos, Naraguta Campus",
    addressRegion: "Plateau State",
    addressCountry: "NG",
  },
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
          <Analytics />
          <SpeedInsights />
        </MotionProvider>
      </body>
    </html>
  );
}
