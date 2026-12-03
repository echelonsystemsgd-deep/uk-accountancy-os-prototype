import type { Metadata } from "next";
import LoginClient from "./LoginClient";
import { SITE_URL, SITE_NAME, TWITTER_HANDLE } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Client Portal Login",
  description:
    "Authenticated director portal for Mercian Wealth clients. Sign in to access property SPV ledgers, statutory tax accounts, and private document vaults.",
  alternates: {
    canonical: `${SITE_URL}/login`,
  },
  openGraph: {
    title: "Client Portal Login | Mercian Wealth Accounting",
    description:
      "Authenticated director portal for Mercian Wealth clients. Sign in to access property SPV ledgers, statutory tax accounts, and private document vaults.",
    url: `${SITE_URL}/login`,
    siteName: SITE_NAME,
    images: [
      {
        url: "/og-image.jpg",
        secureUrl: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "Mercian Wealth Accounting Client Portal Gateway",
        type: "image/jpeg",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Client Portal Login | Mercian Wealth Accounting",
    description:
      "Authenticated director portal for Mercian Wealth Accounting OS and private document vault.",
    images: [`${SITE_URL}/og-image.jpg`],
    creator: TWITTER_HANDLE,
    site: TWITTER_HANDLE,
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return <LoginClient />;
}
