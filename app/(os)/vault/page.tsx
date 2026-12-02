import type { Metadata } from "next";
import VaultClient from "./VaultClient";

export const metadata: Metadata = {
  title: "Private Document Vault — Accountant Handover Pack",
  description:
    "Strictly authenticated private document vault for statutory company records, property deeds, mortgages, and HMRC filings.",
};

export default function VaultPage() {
  return <VaultClient />;
}
