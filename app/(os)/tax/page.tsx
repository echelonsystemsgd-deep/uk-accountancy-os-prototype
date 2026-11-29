import type { Metadata } from "next";
import TaxClient from "./TaxClient";

export const metadata: Metadata = {
  title: "Corporation Tax CT600 & MTD VAT | Mercian Wealth Accounting · HMRC Ready",
  description:
    "Automated UK Corporation Tax computation with 19% to 25% marginal relief and real-time Making Tax Digital VAT Box 1 to 9 quarterly filing generation.",
  alternates: {
    canonical: "https://accounting.mercianwealth.com/tax",
  },
  openGraph: {
    title: "Corporation Tax CT600 & MTD VAT | Mercian Wealth Accounting",
    description:
      "Automated UK Corporation Tax computation with 19% to 25% marginal relief and real-time Making Tax Digital VAT Box 1 to 9 quarterly filing generation.",
    url: "https://accounting.mercianwealth.com/tax",
    siteName: "Mercian Wealth Accounting",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Mercian Wealth Tax & CT600 Interface",
        type: "image/png",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Corporation Tax CT600 & MTD VAT | Mercian Wealth Accounting",
    description:
      "HMRC Making Tax Digital VAT return simulator and Corporation Tax CT600 computation engine.",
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
      "name": "Tax & Compliance",
      "item": "https://accounting.mercianwealth.com/tax",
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
      <TaxClient />
    </>
  );
}
