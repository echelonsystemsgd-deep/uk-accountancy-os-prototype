import type { Metadata } from "next";
import LandingClient from "./LandingClient";
import { SITE_URL, SITE_NAME, TWITTER_HANDLE } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Mercian Wealth Accounting | UK Accountancy Operating System",
  description:
    "Institutional UK accounting software engineered for Section 24 property SPVs and trading automation agencies. Real-time double-entry ledger & HMRC MTD VAT.",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "Mercian Wealth Accounting | UK Accountancy Operating System",
    description:
      "Statutory UK accountancy operating system engineered to exceed QuickBooks and Xero. Built specifically for high-growth Special Purpose Property Vehicles and trading automation agencies.",
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [
      {
        url: "/og-image.jpg",
        secureUrl: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "Mercian Wealth Accounting Operating System Interface Snapshot",
        type: "image/jpeg",
      },
      {
        url: "/og-image.png",
        secureUrl: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "Mercian Wealth Accounting Operating System Interface Snapshot",
        type: "image/png",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mercian Wealth Accounting | UK Accountancy Operating System",
    description:
      "Statutory UK accounting software engineered for property SPVs and trading automation agencies with real-time double-entry compliance.",
    images: [`${SITE_URL}/og-image.jpg`],
    creator: TWITTER_HANDLE,
    site: TWITTER_HANDLE,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How does Section 24 SPV property relief protect UK landlords?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Under Section 24 (Finance Act 2015), personal buy-to-let mortgage interest is restricted to a 20% basic rate tax reducer. Operating via a limited company SPV (Special Purpose Vehicle) permits 100% deduction of finance costs against rental turnover prior to Corporation Tax.",
      },
    },
    {
      "@type": "Question",
      "name": "Is Mercian Wealth Accounting compliant with HMRC Making Tax Digital (MTD)?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Mercian Wealth Accounting features a real-time Box 1 to Box 9 VAT computation engine fully aligned with HMRC Making Tax Digital (MTD) digital link requirements and quarterly electronic filing specifications.",
      },
    },
    {
      "@type": "Question",
      "name": "How does the dual multi-entity general ledger maintain statutory balance?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Every transaction posts synchronous double-entry debits and credits across standard UK nominal codes complying with FRS 102 Section 1A and FRS 105 micro-entity statutory reporting frameworks.",
      },
    },
    {
      "@type": "Question",
      "name": "Does the system calculate UK Corporation Tax CT600 Marginal Relief?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. The tax computation engine automatically applies small profits rate (19%), main rate (25%), and standard marginal relief fractions for companies with profits between £50,000 and £250,000.",
      },
    },
  ],
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <LandingClient />
    </>
  );
}
