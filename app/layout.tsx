import type { Metadata, Viewport } from "next";
import Providers from "@/components/shared/Providers";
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
  metadataBase: new URL("https://accounting.mercianwealth.com"),
  title: {
    default: "Mercian Wealth Accounting | Institutional UK Accounting Operating System",
    template: "%s | Mercian Wealth Accounting",
  },
  description:
    "Institutional multi-entity UK accounting operating system. Double-entry general ledger, Section 24 corporate property relief, real-time bank reconciliation, HMRC Making Tax Digital (MTD) VAT, and CT600 Corporation Tax engine.",
  keywords: [
    "Mercian Wealth",
    "Mercian Wealth Accounting",
    "Sukhpreet Kaur Legacy Wealth Limited",
    "Mercian Wealth Automation",
    "UK Accounting Software",
    "Section 24 SPV Accounting",
    "HMRC MTD VAT",
    "Corporation Tax CT600",
    "Director Loan Account DLA",
    "Double Entry Ledger",
  ],
  authors: [
    { name: "Mercian Wealth", url: "https://mercianwealth.com" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="bg-black text-neutral-100 antialiased min-h-screen overflow-x-hidden selection:bg-white/20 selection:text-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
