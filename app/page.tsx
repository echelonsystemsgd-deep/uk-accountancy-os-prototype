import type { Metadata } from "next";
import LandingClient from "./LandingClient";
import { SITE_URL, SITE_NAME, TWITTER_HANDLE } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Mercian Wealth Accounting | UK Accountancy Operating System",
  description:
    "Institutional UK accounting software engineered for Section 24 property SPVs and trading automation agencies. Real-time double-entry ledger & HMRC MTD VAT.",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "Mercian Wealth Accounting | UK Accountancy Operating System",
    description:
      "Statutory UK accountancy operating system engineered to exceed QuickBooks and Xero. Built specifically for high-growth Special Purpose Property Vehicles and trading automation agencies.",
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [
      {
        url: "/og-image.jpg",
        secureUrl: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "Mercian Wealth Accounting Operating System Interface Snapshot",
        type: "image/jpeg",
      },
      {
        url: "/og-image.png",
        secureUrl: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "Mercian Wealth Accounting Operating System Interface Snapshot",
        type: "image/png",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mercian Wealth Accounting | UK Accountancy Operating System",
    description:
      "Statutory UK accounting software engineered for property SPVs and trading automation agencies with real-time double-entry compliance.",
    images: [`${SITE_URL}/og-image.jpg`],
    creator: TWITTER_HANDLE,
    site: TWITTER_HANDLE,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function Page() {
  return <LandingClient />;
}
