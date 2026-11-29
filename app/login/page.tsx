import type { Metadata } from "next";
import LoginClient from "./LoginClient";
import { SITE_URL, SITE_NAME, TWITTER_HANDLE } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Client Portal Login | Mercian Wealth Accounting · Sovereign Gateway",
  description:
    "Secure biometric and passkey gateway for Mercian Wealth clients. Access property SPV ledgers, statutory tax accounts, and private landlord document vaults.",
  alternates: {
    canonical: `${SITE_URL}/login`,
  },
  openGraph: {
    title: "Client Portal Login | Mercian Wealth Accounting",
    description:
      "Secure biometric and passkey gateway for Mercian Wealth clients. Access property SPV ledgers, statutory tax accounts, and private landlord document vaults.",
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
      "Secure client gateway for Mercian Wealth Accounting operating system and private landlord document vault.",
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
      "name": "Client Portal Login",
      "item": `${SITE_URL}/login`,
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
      <LoginClient />
    </>
  );
}
