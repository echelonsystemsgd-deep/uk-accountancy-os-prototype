import type { Metadata } from "next";
import LoginClient from "./LoginClient";

export const metadata: Metadata = {
  title: "Client Portal Login | Mercian Wealth Accounting · Sovereign Gateway",
  description:
    "Secure biometric and passkey gateway for Mercian Wealth clients. Access property SPV ledgers, statutory tax accounts, and private landlord document vaults.",
  alternates: {
    canonical: "https://accounting.mercianwealth.com/login",
  },
  openGraph: {
    title: "Client Portal Login | Mercian Wealth Accounting",
    description:
      "Secure biometric and passkey gateway for Mercian Wealth clients. Access property SPV ledgers, statutory tax accounts, and private landlord document vaults.",
    url: "https://accounting.mercianwealth.com/login",
    siteName: "Mercian Wealth Accounting",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Mercian Wealth Accounting Client Portal Gateway",
        type: "image/png",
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
    images: ["/og-image.png"],
    creator: "@MercianWealth",
    site: "@MercianWealth",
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
      "item": "https://accounting.mercianwealth.com",
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "Client Portal Login",
      "item": "https://accounting.mercianwealth.com/login",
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
