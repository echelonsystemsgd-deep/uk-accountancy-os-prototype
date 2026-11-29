import { SITE_URL } from "@/lib/siteConfig";
import type { Metadata } from "next";
import SalesClient from "./SalesClient";

export const metadata: Metadata = {
  title: "Sales Ledger & Invoicing | Mercian Wealth Accounting · UK AR Engine",
  description:
    "Generate statutory UK sales invoices, manage recurring client retainers, and settle accounts receivable with automatic HMRC 20% standard rate VAT tags.",
  alternates: {
    canonical: `${SITE_URL}/sales`,
  },
  openGraph: {
    title: "Sales Ledger & Invoicing | Mercian Wealth Accounting",
    description:
      "Generate statutory UK sales invoices, manage recurring client retainers, and settle accounts receivable with automatic HMRC 20% standard rate VAT tags.",
    url: `${SITE_URL}/sales`,
    siteName: "Mercian Wealth Accounting",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Mercian Wealth Sales Ledger Interface",
        type: "image/png",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sales Ledger & Invoicing | Mercian Wealth Accounting",
    description:
      "Statutory UK sales ledger, client retainers, and accounts receivable with VAT tags.",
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
      "item": SITE_URL,
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "Sales Ledger",
      "item": `${SITE_URL}/sales`,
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
      <SalesClient />
    </>
  );
}
