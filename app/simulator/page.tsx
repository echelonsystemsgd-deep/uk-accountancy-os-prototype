import { SITE_URL } from "@/lib/siteConfig";
import type { Metadata } from "next";
import SimulatorClient from "./SimulatorClient";

export const metadata: Metadata = {
  title: "Section 24 Tax Simulator | Mercian Wealth Accounting · UK Property Relief",
  description:
    "Model your Section 24 property tax savings in real time. Compare personal versus corporate SPV mortgage interest relief with live HMRC CT600 calculation.",
  alternates: {
    canonical: `${SITE_URL}/simulator`,
  },
  openGraph: {
    title: "Section 24 Tax Simulator | Mercian Wealth Accounting",
    description:
      "Model your Section 24 property tax savings in real time. Compare personal versus corporate SPV mortgage interest relief with live HMRC CT600 calculation.",
    url: `${SITE_URL}/simulator`,
    siteName: "Mercian Wealth Accounting",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Mercian Wealth Section 24 Tax Simulator Interface",
        type: "image/png",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Section 24 Tax Simulator | Mercian Wealth Accounting",
    description:
      "Interactive Section 24 mortgage interest relief calculator for UK property investment landlords and SPVs.",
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
      "item": SITE_URL,
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "Section 24 Tax Simulator",
      "item": `${SITE_URL}/simulator`,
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
      <SimulatorClient />
    </>
  );
}
