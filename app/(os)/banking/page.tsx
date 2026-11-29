import type { Metadata } from "next";
import BankingClient from "./BankingClient";

export const metadata: Metadata = {
  title: "Open Banking Feed & Reconciliation | Mercian Wealth Accounting · London",
  description:
    "Automated UK Open Banking transaction ingestion and machine learning nominal code reconciliation. Match bank statements to general ledger with zero lag.",
  alternates: {
    canonical: "https://accounting.mercianwealth.com/banking",
  },
  openGraph: {
    title: "Open Banking Feed & Reconciliation | Mercian Wealth Accounting",
    description:
      "Automated UK Open Banking transaction ingestion and machine learning nominal code reconciliation.",
    url: "https://accounting.mercianwealth.com/banking",
    siteName: "Mercian Wealth Accounting",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Mercian Wealth Open Banking Interface",
        type: "image/png",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Open Banking Feed & Reconciliation | Mercian Wealth Accounting",
    description:
      "Live bank feeds with automated nominal code reconciliation and transaction classification.",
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
      "name": "Open Banking Feeds",
      "item": "https://accounting.mercianwealth.com/banking",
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
      <BankingClient />
    </>
  );
}
