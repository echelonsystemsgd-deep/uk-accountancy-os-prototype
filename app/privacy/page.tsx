import type { Metadata } from "next";
import PrivacyClient from "./PrivacyClient";
import { SITE_URL, SITE_NAME, TWITTER_HANDLE } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Privacy Notice | Sovereign Data Protection | Mercian Wealth Accounting",
  description:
    "Plain-English privacy notice for Mercian Wealth Accounting OS. Zero tracking cookies, private self-hosted infrastructure, and full UK GDPR compliance.",
  alternates: {
    canonical: `${SITE_URL}/privacy`,
  },
  openGraph: {
    title: "Privacy Notice | Mercian Wealth Accounting",
    description:
      "Plain-English privacy notice for Mercian Wealth Accounting OS. Zero tracking cookies, private self-hosted infrastructure, and full UK GDPR compliance.",
    url: `${SITE_URL}/privacy`,
    siteName: SITE_NAME,
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Mercian Wealth Privacy Policy",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Notice | Mercian Wealth Accounting",
    description:
      "Plain-English privacy notice for Mercian Wealth Accounting OS. Zero tracking cookies and UK GDPR compliance.",
    images: [`${SITE_URL}/og-image.jpg`],
    creator: TWITTER_HANDLE,
    site: TWITTER_HANDLE,
  },
};

export default function Page() {
  return <PrivacyClient />;
}
