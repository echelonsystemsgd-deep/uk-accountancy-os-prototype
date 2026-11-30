import type { Metadata } from "next";
import WorkClient from "./WorkClient";
import { SITE_URL, SITE_NAME, TWITTER_HANDLE } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Work & Production Systems | Case Studies | Mercian Wealth",
  description:
    "Explore bespoke accounting operating systems and institutional 3D client portals built for UK property SPVs and autonomous automation agencies.",
  alternates: {
    canonical: `${SITE_URL}/work`,
  },
  openGraph: {
    title: "Work & Production Systems | Mercian Wealth Accounting",
    description:
      "Explore bespoke accounting operating systems and institutional 3D client portals built for UK property SPVs and autonomous automation agencies.",
    url: `${SITE_URL}/work`,
    siteName: SITE_NAME,
    images: [
      {
        url: "/og-image.jpg",
        secureUrl: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "Mercian Wealth Work and Systems Showcase",
        type: "image/jpeg",
      },
      {
        url: "/og-image.png",
        secureUrl: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "Mercian Wealth Work and Systems Showcase",
        type: "image/png",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Work & Production Systems | Mercian Wealth Accounting",
    description:
      "Explore bespoke accounting operating systems and institutional 3D client portals built for UK property SPVs and autonomous automation agencies.",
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
      "name": "Production Work",
      "item": `${SITE_URL}/work`,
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
      <WorkClient />
    </>
  );
}
