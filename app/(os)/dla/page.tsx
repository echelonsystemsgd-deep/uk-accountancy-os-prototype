import type { Metadata } from "next";
import DlaClient from "./DlaClient";

export const metadata: Metadata = {
  title: "Director's Loan Account (DLA) | Mercian Wealth Accounting · S455 Relief",
  description:
    "Monitor director capital injections and drawings in real time. Safeguard against Section 455 CTA 2010 33.75% tax charges with statutory ledger tracking.",
  alternates: {
    canonical: "https://accounting.mercianwealth.com/dla",
  },
  openGraph: {
    title: "Director's Loan Account (DLA) | Mercian Wealth Accounting",
    description:
      "Monitor director capital injections and drawings in real time. Safeguard against Section 455 CTA 2010 33.75% tax charges with statutory ledger tracking.",
    url: "https://accounting.mercianwealth.com/dla",
    siteName: "Mercian Wealth Accounting",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Mercian Wealth Director's Loan Account Interface",
        type: "image/png",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Director's Loan Account (DLA) | Mercian Wealth Accounting",
    description:
      "Real-time Director Loan Account management with Section 455 CTA 2010 tax charge exposure monitoring.",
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
      "name": "Director Loan Account",
      "item": "https://accounting.mercianwealth.com/dla",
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
      <DlaClient />
    </>
  );
}
