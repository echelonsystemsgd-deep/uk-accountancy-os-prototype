import { NextRequest, NextResponse } from "next/server";
import { computeVatReturn } from "@/lib/accounting/doubleEntryEngine";
import { SalesInvoice, SupplierBill, EntityId } from "@/lib/types/accounting";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      entityId = "mercian_automation",
      invoices = [],
      bills = [],
    } = body;

    if (entityId !== "legacy_wealth" && entityId !== "mercian_automation") {
      return NextResponse.json(
        {
          error: "Invalid entityId. Must be 'mercian_automation' or 'legacy_wealth'.",
        },
        { status: 400 }
      );
    }

    if (entityId === "legacy_wealth") {
      return NextResponse.json(
        {
          success: true,
          entityId,
          vatRegistered: false,
          exemptReason: "Residential property letting is an exempt supply for UK VAT purposes under Schedule 9 Group 1 of VATA 1994. No VAT registration required.",
          boxReport: null,
        },
        { status: 200 }
      );
    }

    // Validate invoices and bills arrays
    if (!Array.isArray(invoices) || !Array.isArray(bills)) {
      return NextResponse.json(
        {
          error: "invoices and bills must be arrays.",
        },
        { status: 400 }
      );
    }

    const typedInvoices = invoices as SalesInvoice[];
    const typedBills = bills as SupplierBill[];

    const vatReport = computeVatReturn(typedInvoices, typedBills, entityId as EntityId);

    return NextResponse.json(
      {
        success: true,
        entityId,
        vatRegistered: true,
        vatNumber: "GB 482 9102 73",
        period: vatReport.period,
        dueDate: vatReport.dueDate,
        status: vatReport.status,
        boxes: {
          box1: {
            name: "VAT due in this period on sales and other outputs",
            amount: vatReport.box1VatDueOnSales,
          },
          box2: {
            name: "VAT due in this period on acquisitions from EC Member States",
            amount: vatReport.box2VatDueOnAcquisitions,
          },
          box3: {
            name: "Total VAT due (Box 1 + Box 2)",
            amount: vatReport.box3TotalVatDue,
          },
          box4: {
            name: "VAT reclaimed in this period on purchases and other inputs",
            amount: vatReport.box4VatReclaimedOnPurchases,
          },
          box5: {
            name: "Net VAT to be paid to HMRC or reclaimed (Box 3 - Box 4)",
            amount: vatReport.box5NetVatPayable,
            type: vatReport.box5NetVatPayable >= 0 ? "PAYABLE_TO_HMRC" : "REPAYMENT_FROM_HMRC",
          },
          box6: {
            name: "Total value of sales and all other outputs excluding any VAT",
            amount: vatReport.box6TotalSalesExVat,
          },
          box7: {
            name: "Total value of purchases and all other inputs excluding any VAT",
            amount: vatReport.box7TotalPurchasesExVat,
          },
          box8: {
            name: "Total value of all supplies of goods to EC Member States",
            amount: vatReport.box8TotalSuppliesExVat,
          },
          box9: {
            name: "Total value of all acquisitions of goods from EC Member States",
            amount: vatReport.box9TotalAcquisitionsExVat,
          },
        },
        mtdCompliant: true,
        submissionProtocol: "HMRC Making Tax Digital for VAT API v1.0",
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        error: "Failed to calculate MTD VAT return",
        details: message,
      },
      { status: 500 }
    );
  }
}
