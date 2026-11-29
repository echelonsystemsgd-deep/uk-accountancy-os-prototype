import type { Metadata } from "next";
import DashboardClient from "./DashboardClient";

export const metadata: Metadata = {
  title: "Practice Dashboard | Mercian Wealth Accounting · Multi-Entity Control",
  description:
    "Real-time financial command center for UK property SPVs and agencies. Monitor live P&L, Section 24 tax relief, and HMRC Corporation Tax provisions.",
  alternates: {
    canonical: "https://accounting.mercianwealth.com/dashboard",
  },
  openGraph: {
    title: "Practice Dashboard | Mercian Wealth Accounting",
    description:
      "Real-time statutory accounting dashboard for UK property SPVs and trading automation agencies.",
    url: "https://accounting.mercianwealth.com/dashboard",
    siteName: "Mercian Wealth Accounting",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Mercian Wealth Practice Dashboard Interface",
        type: "image/png",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Practice Dashboard | Mercian Wealth Accounting",
    description:
      "Statutory multi-entity practice dashboard with live P&L and Corporation Tax estimations.",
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
      "name": "Practice Dashboard",
      "item": "https://accounting.mercianwealth.com/dashboard",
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
      <DashboardClient />
    </>
  );
}
