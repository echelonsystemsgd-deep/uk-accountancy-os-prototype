import type { Metadata } from "next";
import PropertiesClient from "./PropertiesClient";

export const metadata: Metadata = {
  title: "Property Portfolio & SPV Asset Register | Mercian Wealth Accounting",
  description:
    "Track residential and commercial SPV property portfolios, buy-to-let mortgage balances, AST rental income, and capital additions with statutory precision.",
  alternates: {
    canonical: "https://accounting.mercianwealth.com/properties",
  },
  openGraph: {
    title: "Property Portfolio & SPV Asset Register | Mercian Wealth Accounting",
    description:
      "Track residential and commercial SPV property portfolios, buy-to-let mortgage balances, AST rental income, and capital additions with statutory precision.",
    url: "https://accounting.mercianwealth.com/properties",
    siteName: "Mercian Wealth Accounting",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Mercian Wealth SPV Property Register Interface",
        type: "image/png",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Property Portfolio & SPV Asset Register | Mercian Wealth Accounting",
    description:
      "UK property investment SPV asset register and capital additions management.",
    images: ["/og-image.png"],
    creator: "@MercianWealth",
    site: "@MercianWealth",
  },
  robots: {
    index: false,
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
      "name": "Property Portfolio",
      "item": "https://accounting.mercianwealth.com/properties",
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
      <PropertiesClient />
    </>
  );
}
