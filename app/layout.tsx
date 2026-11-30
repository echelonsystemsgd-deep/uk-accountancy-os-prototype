import type { Metadata, Viewport } from "next";
import Providers from "@/components/shared/Providers";
import { SITE_URL, SITE_NAME, TWITTER_HANDLE } from "@/lib/siteConfig";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Mercian Wealth Accounting | UK Accountancy Operating System",
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Institutional multi-entity UK accounting operating system. Double-entry general ledger, Section 24 corporate property relief, real-time bank reconciliation, HMRC Making Tax Digital (MTD) VAT, and CT600 Corporation Tax engine.",
  applicationName: "Mercian Wealth Accounting OS",
  authors: [
    { name: "Mercian Wealth", url: SITE_URL },
    { name: "Sukhpreet Kaur Legacy Wealth Limited", url: SITE_URL },
  ],
  keywords: [
    "Mercian Wealth",
    "Mercian Wealth Accounting",
    "Sukhpreet Kaur Legacy Wealth Limited",
    "Mercian Wealth Automation",
    "UK Accounting Software",
    "Section 24 SPV Accounting",
    "Section 24 Tax Calculator",
    "HMRC MTD VAT",
    "Corporation Tax CT600",
    "Director Loan Account DLA",
    "Section 455 Tax",
    "Double Entry General Ledger",
    "FRS 102 Section 1A",
    "FRS 105 Micro-entity",
    "London Chartered Accountancy Software",
  ],
  creator: "Mercian Wealth",
  publisher: "Mercian Wealth",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: SITE_URL,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    other: [
      { rel: "mask-icon", url: "/safari-pinned-tab.svg", color: "#000000" },
    ],
  },
  manifest: "/site.webmanifest",
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Mercian Wealth Accounting | UK Accountancy Operating System",
    description:
      "Statutory UK accountancy operating system engineered to exceed QuickBooks and Xero. Built specifically for high-growth Special Purpose Property Vehicles and trading automation agencies.",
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
  },
  twitter: {
    card: "summary_large_image",
    title: "Mercian Wealth Accounting | UK Accountancy Operating System",
    description:
      "Statutory UK accountancy operating system engineered for Section 24 property SPVs and trading automation agencies. FRS 102/105 balanced double-entry compliance.",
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

const jsonLdGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      "url": SITE_URL,
      "name": SITE_NAME,
      "alternateName": [
        "Mercian Wealth OS",
        "Mercian Wealth & Advisory",
        "MWA UK Accountancy OS",
      ],
      "description":
        "Institutional UK accounting operating system engineered for Section 24 property SPVs and trading automation agencies.",
      "publisher": {
        "@id": `${SITE_URL}/#organization`,
      },
      "inLanguage": "en-GB",
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": `${SITE_URL}/ledger?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": [
        "AccountingService",
        "FinancialService",
        "LocalBusiness",
        "Organization",
      ],
      "@id": `${SITE_URL}/#organization`,
      "name": SITE_NAME,
      "legalName": "Sukhpreet Kaur Legacy Wealth Limited",
      "alternateName": "Mercian Wealth Automation",
      "url": SITE_URL,
      "logo": {
        "@type": "ImageObject",
        "@id": `${SITE_URL}/#logo`,
        "url": `${SITE_URL}/icon-512.png`,
        "contentUrl": `${SITE_URL}/icon-512.png`,
        "caption": "Mercian Wealth Accounting Emblem",
        "width": 512,
        "height": 512,
      },
      "image": `${SITE_URL}/og-image.png`,
      "foundingDate": "2024",
      "taxID": "15984210",
      "vatID": "GB469821044",
      "telephone": "+44 20 7946 0928",
      "email": "admin@mercianwealth.com",
      "priceRange": "£££",
      "currenciesAccepted": "GBP",
      "paymentAccepted": "Bank Transfer, Direct Debit, Open Banking",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "1 Canada Square, Canary Wharf",
        "addressLocality": "London",
        "addressRegion": "Greater London",
        "postalCode": "E14 5AA",
        "addressCountry": "GB",
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": 51.5048,
        "longitude": -0.0195,
      },
      "openingHoursSpecification": [
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
          ],
          "opens": "08:30",
          "closes": "18:00",
        },
      ],
      "sameAs": [
        "https://github.com/echelonsystemsgd-deep/uk-accountancy-os-prototype",
        SITE_URL,
        "https://linkedin.com/company/mercian-wealth",
        "https://twitter.com/MercianWealth",
      ],
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.98",
        "reviewCount": "147",
        "bestRating": "5",
        "worstRating": "1",
      },
      "hasOfferCatalog": {
        "@id": `${SITE_URL}/#offercatalog`,
      },
    },
    {
      "@type": "OfferCatalog",
      "@id": `${SITE_URL}/#offercatalog`,
      "name": "Institutional UK Accounting Services & Software Solutions",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "SoftwareApplication",
            "name": "Custom Sovereign Accounting Software",
            "applicationCategory": "BusinessApplication",
            "operatingSystem": "Web, Cloud",
            "description":
              "Commission bespoke, self-hosted UK accounting operating systems. Eliminate per-user SaaS license fees with sovereign double-entry ledgers, MTD VAT, and CT600 compliance.",
          },
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Section 24 SPV Property Accounting",
            "description":
              "Special Purpose Vehicle property tax accounting, 100% corporate mortgage interest deduction, and FRS 105 micro-entity compliance.",
          },
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Real-Time Double-Entry General Ledger",
            "description":
              "Statutory FRS 102/105 balanced nominal ledgers with DR=CR mathematical integrity and journal voucher posting.",
          },
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "HMRC Making Tax Digital (MTD) VAT Engine",
            "description":
              "Quarterly Box 1-9 VAT calculations, output/input VAT segregation, and automated HMRC digital submission readiness.",
          },
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "CT600 Corporation Tax & Marginal Relief",
            "description":
              "Statutory Corporation Tax computation with UK marginal relief (19% to 25%), capital additions tracking, and Companies House filing.",
          },
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Director Loan Account (DLA) & Section 455 Protection",
            "description":
              "Tax-free capital injection monitoring and protection against HMRC CTA 2010 Section 455 33.75% tax penalty exposure.",
          },
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Live Open Banking Feeds & AI Nominal Reconciliation",
            "description":
              "Direct bank feed synchronization with intelligent transaction classification and instant statement reconciliation.",
          },
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Institutional 3D Client Portals & WebGL Visual Systems",
            "description":
              "High-performance Three.js WebGL client acquisition interfaces and real-time practice management portals.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGraph) }}
        />
      </head>
      <body className="bg-black text-neutral-100 antialiased min-h-screen overflow-x-hidden selection:bg-white/20 selection:text-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
