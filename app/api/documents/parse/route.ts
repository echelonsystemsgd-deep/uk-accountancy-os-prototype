import { NextResponse } from "next/server";
import { parseAccountingDocument } from "@/lib/accounting/documentParser";
import { EntityId } from "@/lib/types/accounting";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 12 * 1024 * 1024; // 12 MB limit

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No file uploaded. Please attach a PDF, CSV, TXT, or image receipt." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "Uploaded file is empty (0 bytes)." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "File exceeds 12 MB maximum upload limit." },
        { status: 413 }
      );
    }

    const rawEntity = String(formData.get("entityId") || "legacy_wealth");
    const entityId: EntityId =
      rawEntity === "mercian_automation" ? "mercian_automation" : "legacy_wealth";

    const rawDocType = String(formData.get("docType") || "bill");
    const docType =
      rawDocType === "invoice" || rawDocType === "statement" || rawDocType === "receipt"
        ? rawDocType
        : "bill";

    const vatRegistered = String(formData.get("vatRegistered") || "true") === "true";

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const parsed = await parseAccountingDocument({
      buffer,
      fileName: file.name,
      mimeType: file.type,
      entityId,
      docType,
      vatRegistered,
    });

    // Return a preview Data URL for files up to 2.5 MB so the user can view/download their attached PDF/image immediately
    let previewDataUrl: string | undefined;
    if (buffer.length <= 2.5 * 1024 * 1024) {
      const safeMime =
        file.type ||
        (file.name.toLowerCase().endsWith(".pdf") ? "application/pdf" : "application/octet-stream");
      previewDataUrl = `data:${safeMime};base64,${buffer.toString("base64")}`;
    }

    return NextResponse.json({
      ok: true,
      parsed,
      previewDataUrl,
    });
  } catch (err: any) {
    console.error("Document upload/parse API error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to process uploaded document." },
      { status: 500 }
    );
  }
}
