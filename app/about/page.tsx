import type { Metadata } from "next";
import AboutClient from "./AboutClient";
import { SITE_URL, SITE_NAME, TWITTER_HANDLE } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "About | Sovereign Accounting & Engineering Discipline | Mercian Wealth",
  description:
    "We architect bespoke accounting operating systems for UK property SPVs and commercial automation agencies. One discipline, zero hand-offs.",
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
  openGraph: {
    title: "About Mercian Wealth Accounting | Sovereign Engineering",
    description:
      "We architect bespoke accounting operating systems for UK property SPVs and commercial automation agencies. One discipline, zero hand-offs.",
    url: `${SITE_URL}/about`,
    siteName: SITE_NAME,
    images: [
      {
        url: "/og-image.jpg",
        secureUrl: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "About Mercian Wealth Accounting",
        type: "image/jpeg",
      },
      {
        url: "/og-image.png",
        secureUrl: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "About Mercian Wealth Accounting",
        type: "image/png",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "About Mercian Wealth Accounting | Sovereign Engineering",
    description:
      "We architect bespoke accounting operating systems for UK property SPVs and commercial automation agencies.",
    images: [`${SITE_URL}/og-image.jpg`],
    creator: TWITTER_HANDLE,
    site: TWITTER_HANDLE,
  },
  robots: {
    index: true,
    follow: true,
  },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": SITE_URL,
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "About",
      "item": `${SITE_URL}/about`,
    },
  ],
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <AboutClient />
    </>
  );
}
