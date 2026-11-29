import type { Metadata } from "next";
import LedgerClient from "./LedgerClient";

export const metadata: Metadata = {
  title: "General Ledger & Chart of Accounts | Mercian Wealth Accounting",
  description:
    "Statutory FRS 102 and FRS 105 double-entry general ledger. Post verified debit and credit journals with real-time balance sheet mathematical verification.",
  alternates: {
    canonical: "https://accounting.mercianwealth.com/ledger",
  },
  openGraph: {
    title: "General Ledger & Chart of Accounts | Mercian Wealth Accounting",
    description:
      "Statutory FRS 102 and FRS 105 double-entry general ledger. Post verified debit and credit journals with real-time balance sheet mathematical verification.",
    url: "https://accounting.mercianwealth.com/ledger",
    siteName: "Mercian Wealth Accounting",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Mercian Wealth General Ledger Interface",
        type: "image/png",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "General Ledger & Chart of Accounts | Mercian Wealth Accounting",
    description:
      "Statutory double-entry general ledger with verified journal postings and DR=CR balance validation.",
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
      "name": "General Ledger",
      "item": "https://accounting.mercianwealth.com/ledger",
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
      <LedgerClient />
    </>
  );
}
