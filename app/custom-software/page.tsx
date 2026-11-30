import type { Metadata } from "next";
import CustomSoftwareClient from "./CustomSoftwareClient";
import { SITE_URL, SITE_NAME, TWITTER_HANDLE } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Custom Accounting Software | Stop Paying Rent on Software | Mercian Wealth",
  description:
    "Replace recurring SaaS licence fees with your company’s own sovereign accounting software. Built specifically for UK Property SPVs and technology automation agencies.",
  alternates: {
    canonical: `${SITE_URL}/custom-software`,
  },
  openGraph: {
    title: "Custom Accounting Software | Mercian Wealth Accounting",
    description:
      "Stop paying per-user subscription fees to QuickBooks and Xero. Commission your firm's own double-entry accounting OS with full UK tax compliance.",
    url: `${SITE_URL}/custom-software`,
    siteName: SITE_NAME,
    images: [
      {
        url: "/og-image.jpg",
        secureUrl: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "Custom Accounting Software Architecture Snapshot",
        type: "image/jpeg",
      },
      {
        url: "/og-image.png",
        secureUrl: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "Custom Accounting Software Architecture Snapshot",
        type: "image/png",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Custom Accounting Software | Mercian Wealth Accounting",
    description:
      "Stop paying per-user subscription fees to QuickBooks and Xero. Commission your firm's own double-entry accounting OS with full UK tax compliance.",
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
      "name": "Custom Software",
      "item": `${SITE_URL}/custom-software`,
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
      <CustomSoftwareClient />
    </>
  );
}
