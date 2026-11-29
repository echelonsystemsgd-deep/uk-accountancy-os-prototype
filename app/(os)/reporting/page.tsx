import type { Metadata } from "next";
import ReportingClient from "./ReportingClient";

export const metadata: Metadata = {
  title: "Financial Statements & Trial Balance | Mercian Wealth Accounting",
  description:
    "Generate statutory Income Statements, Balance Sheets, and Trial Balances. Instant one-click A4 PDF export formatted for Companies House and HMRC filings.",
  alternates: {
    canonical: "https://accounting.mercianwealth.com/reporting",
  },
  openGraph: {
    title: "Financial Statements & Trial Balance | Mercian Wealth Accounting",
    description:
      "Generate statutory Income Statements, Balance Sheets, and Trial Balances. Instant one-click A4 PDF export formatted for Companies House and HMRC filings.",
    url: "https://accounting.mercianwealth.com/reporting",
    siteName: "Mercian Wealth Accounting",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Mercian Wealth Financial Statements Interface",
        type: "image/png",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Financial Statements & Trial Balance | Mercian Wealth Accounting",
    description:
      "Statutory UK Income Statement (P&L), Balance Sheet, and Trial Balance with one-click PDF export.",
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
      "name": "Financial Statements",
      "item": "https://accounting.mercianwealth.com/reporting",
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
      <ReportingClient />
    </>
  );
}
