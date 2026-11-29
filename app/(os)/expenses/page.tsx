import type { Metadata } from "next";
import ExpensesClient from "./ExpensesClient";

export const metadata: Metadata = {
  title: "Purchases & Expense Ledger | Mercian Wealth Accounting · UK AP Engine",
  description:
    "Capture supplier invoices with OCR data extraction, assign statutory property nominal codes, and separate deductible repairs from capital improvements.",
  alternates: {
    canonical: "https://accounting.mercianwealth.com/expenses",
  },
  openGraph: {
    title: "Purchases & Expense Ledger | Mercian Wealth Accounting",
    description:
      "Capture supplier invoices with OCR data extraction, assign statutory property nominal codes, and separate deductible repairs from capital improvements.",
    url: "https://accounting.mercianwealth.com/expenses",
    siteName: "Mercian Wealth Accounting",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Mercian Wealth Expenses & Bills Interface",
        type: "image/png",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Purchases & Expense Ledger | Mercian Wealth Accounting",
    description:
      "UK AP purchases ledger with OCR bill data extraction and property expenditure classification.",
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
      "name": "Purchases & Expenses",
      "item": "https://accounting.mercianwealth.com/expenses",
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
      <ExpensesClient />
    </>
  );
}
