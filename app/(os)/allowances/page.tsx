import type { Metadata } from "next";
import AllowancesClient from "./AllowancesClient";

export const metadata: Metadata = {
  title: "HMRC Allowable Expense Trackers — WFH, Electricity & Mileage",
  description:
    "2026/27 GOV.UK compliant work-from-home time & utility apportionment tracker and 55p/mile business mileage log.",
};

export default function AllowancesPage() {
  return <AllowancesClient />;
}
