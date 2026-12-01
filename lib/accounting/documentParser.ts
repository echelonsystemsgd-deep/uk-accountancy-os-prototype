import zlib from "zlib";
import { EntityId, IngestionStatementRow, UKTaxType } from "@/lib/types/accounting";
import { classifyTransaction, parseStatementText } from "./ingestionAgent";

export interface ParsedDocumentResult {
  fileName: string;
  mimeType: string;
  fileSize: number;
  docCategory: "invoice" | "bill" | "statement" | "receipt";
  extractionMethod: "pdf-text" | "csv-parser" | "filename-fallback" | "image-attachment";
  extractedTextPreview: string;
  counterpartyName: string;
  referenceNumber: string;
  issueDate: string;
  dueDate: string;
  subtotal: number;
  vatAmount: number;
  totalAmount: number;
  taxType: UKTaxType;
  description: string;
  suggestedAccountCode: string;
  suggestedAccountName: string;
  confidence: number;
  statementRows: IngestionStatementRow[];
  hasSelectableText: boolean;
}

/**
 * Decodes PDF literal string escapes like \( \) \n \r \t \ddd
 */
function decodePdfLiteral(str: string): string {
  return str
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "\r")
    .replace(/\\t/g, "\t")
    .replace(/\\\(/g, "(")
    .replace(/\\\)/g, ")")
    .replace(/\\\\/g, "\\")
    .replace(/\\([0-7]{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)));
}

/**
 * Decodes PDF hex string like <496E766F696365>
 */
function decodePdfHex(hex: string): string {
  const clean = hex.replace(/[^0-9A-Fa-f]/g, "");
  if (!clean) return "";
  // Handle UTF-16BE BOM (FEFF)
  if (clean.length >= 4 && clean.toUpperCase().startsWith("FEFF")) {
    let out = "";
    for (let i = 4; i + 3 < clean.length; i += 4) {
      const code = parseInt(clean.slice(i, i + 4), 16);
      if (code >= 32 || code === 10 || code === 13) out += String.fromCharCode(code);
    }
    return out;
  }
  let out = "";
  for (let i = 0; i + 1 < clean.length; i += 2) {
    const code = parseInt(clean.slice(i, i + 2), 16);
    if (code >= 32 && code <= 126) out += String.fromCharCode(code);
    else if (code === 163) out += "£";
    else if (code === 10 || code === 13) out += " ";
  }
  return out;
}

/**
 * Extracts text from PDF content stream operators (BT...ET, Tj, TJ)
 */
function extractTextFromContentStream(content: string): string[] {
  const chunks: string[] = [];

  // Match TJ arrays: [(Hello) -10 ( World)] TJ
  const tjArrayRegex = /\[([\s\S]*?)\]\s*TJ/g;
  let m: RegExpExecArray | null;
  while ((m = tjArrayRegex.exec(content)) !== null) {
    const inner = m[1];
    let line = "";
    const tokenRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)|<([0-9A-Fa-f\s]+)>/g;
    let t: RegExpExecArray | null;
    while ((t = tokenRegex.exec(inner)) !== null) {
      if (t[1] !== undefined) line += decodePdfLiteral(t[1]);
      else if (t[2] !== undefined) line += decodePdfHex(t[2]);
    }
    if (line.trim()) chunks.push(line.trim());
  }

  // Match single Tj / ' / " strings: (Invoice #1234) Tj
  const tjSingleRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*(?:Tj|'|")/g;
  while ((m = tjSingleRegex.exec(content)) !== null) {
    const decoded = decodePdfLiteral(m[1]).trim();
    if (decoded) chunks.push(decoded);
  }

  // Match hex Tj strings: <496E76> Tj
  const tjHexRegex = /<([0-9A-Fa-f\s]{4,})>\s*Tj/g;
  while ((m = tjHexRegex.exec(content)) !== null) {
    const decoded = decodePdfHex(m[1]).trim();
    if (decoded) chunks.push(decoded);
  }

  return chunks;
}

/**
 * Pure Node.js PDF text extractor (supports both uncompressed and FlateDecode compressed streams)
 * Zero native C++ or canvas dependencies — 100% compatible with Vercel Serverless & local Node.
 */
export function extractTextFromPdfBuffer(buffer: Buffer): string {
  const latin1 = buffer.toString("latin1");
  const allTextChunks: string[] = [];

  // 1. Extract from any uncompressed BT..ET blocks directly in raw PDF
  allTextChunks.push(...extractTextFromContentStream(latin1));

  // 2. Locate all stream...endstream blocks and attempt zlib decompression
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match: RegExpExecArray | null;
  let streamCount = 0;

  while ((match = streamRegex.exec(latin1)) !== null && streamCount < 150) {
    streamCount++;
    const rawStreamStr = match[1];
    const streamBuf = Buffer.from(rawStreamStr, "latin1");

    const tryDecode = (buf: Buffer) => {
      const str = buf.toString("latin1");
      if (str.includes("Tj") || str.includes("TJ") || str.includes("BT")) {
        const extracted = extractTextFromContentStream(str);
        if (extracted.length > 0) {
          allTextChunks.push(...extracted);
        }
      }
    };

    try {
      const inflated = zlib.inflateSync(streamBuf);
      tryDecode(inflated);
      continue;
    } catch {
      // Try raw deflate fallback
      try {
        const inflatedRaw = zlib.inflateRawSync(streamBuf);
        tryDecode(inflatedRaw);
        continue;
      } catch {
        // Not a zlib stream or image binary — skip safely
      }
    }
  }

  // Deduplicate adjacent identical strings and clean whitespace
  const cleaned = allTextChunks
    .map((s) => s.replace(/[^\x20-\x7E£€\n]/g, " ").replace(/\s+/g, " ").trim())
    .filter((s) => s.length > 0);

  return cleaned.join("\n");
}

function normalizeDateString(raw: string): string | null {
  const trimmed = raw.trim();
  // YYYY-MM-DD
  const iso = trimmed.match(/\b(20\d{2})[-/](\d{1,2})[-/](\d{1,2})\b/);
  if (iso) {
    return `${iso[1]}-${iso[2].padStart(2, "0")}-${iso[3].padStart(2, "0")}`;
  }
  // UK DD/MM/YYYY or DD-MM-YYYY or DD.MM.YYYY
  const uk = trimmed.match(/\b(\d{1,2})[/.-](\d{1,2})[/.-](20\d{2})\b/);
  if (uk) {
    const day = parseInt(uk[1], 10);
    const mon = parseInt(uk[2], 10);
    if (mon >= 1 && mon <= 12 && day >= 1 && day <= 31) {
      return `${uk[3]}-${String(mon).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }
  }
  // DD Mon YYYY (e.g. 14 Mar 2026)
  const months: Record<string, string> = {
    jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
    jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
  };
  const named = trimmed.match(/\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(20\d{2})\b/i);
  if (named) {
    const mon = months[named[2].toLowerCase().slice(0, 3)];
    if (mon) {
      return `${named[3]}-${mon}-${named[1].padStart(2, "0")}`;
    }
  }
  return null;
}

function cleanCounterpartyFromFilename(fileName: string): string {
  const base = fileName.replace(/\.[^.]+$/, "");
  const cleaned = base
    .replace(/[_-]+/g, " ")
    .replace(/\b(invoice|inv|bill|receipt|statement|pdf|scan|copy|final|paid|20\d{2})\b/gi, "")
    .replace(/\b\d{4,}\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length >= 2) {
    return cleaned
      .split(" ")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  }
  return "";
}

/**
 * Extracts structured accounting fields from raw text (PDF or TXT) and filename
 */
export function parseAccountingDocument(params: {
  buffer: Buffer;
  fileName: string;
  mimeType: string;
  entityId: EntityId;
  docType: "invoice" | "bill" | "statement" | "receipt";
  vatRegistered?: boolean;
}): ParsedDocumentResult {
  const { buffer, fileName, mimeType, entityId, docType, vatRegistered = true } = params;
  const lowerName = fileName.toLowerCase();
  const isPdf = mimeType === "application/pdf" || lowerName.endsWith(".pdf");
  const isCsvOrTxt =
    mimeType.includes("csv") ||
    mimeType.includes("text") ||
    lowerName.endsWith(".csv") ||
    lowerName.endsWith(".txt") ||
    lowerName.endsWith(".tsv");
  const isImage =
    mimeType.startsWith("image/") ||
    /\.(png|jpg|jpeg|webp)$/i.test(lowerName);

  const today = new Date().toISOString().split("T")[0];
  const defaultDue = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

  // Case 1: CSV / TXT Bank Statement
  if (isCsvOrTxt) {
    const rawText = buffer.toString("utf-8");
    const rows = parseStatementText(rawText, entityId, fileName);
    const totalAmount = rows.reduce((s, r) => s + Math.abs(r.amount), 0);
    return {
      fileName,
      mimeType: mimeType || "text/csv",
      fileSize: buffer.length,
      docCategory: "statement",
      extractionMethod: "csv-parser",
      extractedTextPreview: rawText.slice(0, 600),
      counterpartyName: cleanCounterpartyFromFilename(fileName) || "Bank Statement Import",
      referenceNumber: `STMT-${Date.now().toString().slice(-4)}`,
      issueDate: rows[0]?.date || today,
      dueDate: defaultDue,
      subtotal: Number(totalAmount.toFixed(2)),
      vatAmount: 0,
      totalAmount: Number(totalAmount.toFixed(2)),
      taxType: "NONE",
      description: `Imported ${rows.length} transactions from ${fileName}`,
      suggestedAccountCode: rows[0]?.accountCode || "7020",
      suggestedAccountName: rows[0]?.accountName || "General Operating",
      confidence: rows.length > 0 ? 0.94 : 0.5,
      statementRows: rows,
      hasSelectableText: true,
    };
  }

  // Case 2: Image receipt/invoice upload (no OCR binary required, returns clean attachment + filename hints)
  if (isImage) {
    const guessedName = cleanCounterpartyFromFilename(fileName) || "Uploaded Receipt";
    const refMatch = fileName.match(/(INV|BILL|REC|REF)[-_ ]?(\d{3,8})/i);
    const classification = classifyTransaction(
      entityId,
      `${guessedName} ${fileName}`,
      0,
      docType === "invoice" ? "credit" : "debit"
    );
    return {
      fileName,
      mimeType: mimeType || "image/jpeg",
      fileSize: buffer.length,
      docCategory: docType,
      extractionMethod: "image-attachment",
      extractedTextPreview: `Image attached: ${fileName} (${Math.max(1, Math.round(buffer.length / 1024))} KB). Confirm amount & details below.`,
      counterpartyName: guessedName,
      referenceNumber: refMatch ? refMatch[0].toUpperCase() : `${docType === "invoice" ? "INV" : "BILL"}-${Date.now().toString().slice(-4)}`,
      issueDate: today,
      dueDate: defaultDue,
      subtotal: 0,
      vatAmount: 0,
      totalAmount: 0,
      taxType: docType === "invoice" ? (vatRegistered ? "OUTPUT2" : "NONE") : "INPUT2",
      description: `Attached receipt image: ${fileName}`,
      suggestedAccountCode: classification.accountCode,
      suggestedAccountName: classification.accountName,
      confidence: 0.7,
      statementRows: [],
      hasSelectableText: false,
    };
  }

  // Case 3: PDF Invoice, Bill, Receipt, or Bank Statement
  const extractedText = isPdf ? extractTextFromPdfBuffer(buffer) : buffer.toString("utf-8");
  const hasSelectableText = extractedText.trim().length > 15;
  const lines = extractedText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  // Extract Reference Number (Invoice # / Bill #)
  const refPatterns = [
    /(?:Invoice\s*(?:No\.?|Number|#)|Bill\s*(?:No\.?|Number|#)|Reference|Ref\.?)\s*[:#]?\s*([A-Z0-9][A-Z0-9-_/]{2,20})/i,
    /\b((?:INV|BILL|SI|PI|REF|DOC|MW)[-_]?\d{3,10})\b/i,
  ];
  let referenceNumber = "";
  for (const pat of refPatterns) {
    const m = extractedText.match(pat);
    if (m?.[1]) {
      referenceNumber = m[1].trim().toUpperCase();
      break;
    }
  }
  if (!referenceNumber) {
    const fnRef = fileName.match(/(INV|BILL|REF)[-_ ]?(\d{3,8})/i);
    referenceNumber = fnRef
      ? fnRef[0].toUpperCase().replace(/\s+/g, "-")
      : `${docType === "invoice" ? "INV" : "BILL"}-${Date.now().toString().slice(-4)}`;
  }

  // Extract Dates
  let issueDate = today;
  let dueDate = defaultDue;
  const issueMatch = extractedText.match(
    /(?:Invoice\s*Date|Issue\s*Date|Date\s*Issued|Date)\s*[:]?\s*([^\n]{6,22})/i
  );
  if (issueMatch?.[1]) {
    const parsed = normalizeDateString(issueMatch[1]);
    if (parsed) issueDate = parsed;
  } else {
    const anyDate = normalizeDateString(extractedText);
    if (anyDate) issueDate = anyDate;
  }

  const dueMatch = extractedText.match(
    /(?:Due\s*Date|Payment\s*Due|Pay\s*By)\s*[:]?\s*([^\n]{6,22})/i
  );
  if (dueMatch?.[1]) {
    const parsed = normalizeDateString(dueMatch[1]);
    if (parsed) dueDate = parsed;
  }

  // Extract Monetary Amounts (£)
  const extractLabeledAmount = (regex: RegExp): number | null => {
    const m = extractedText.match(regex);
    if (m?.[1]) {
      const val = parseFloat(m[1].replace(/,/g, ""));
      if (!isNaN(val) && val > 0) return val;
    }
    return null;
  };

  let totalAmount =
    extractLabeledAmount(/\b(?:Grand\s*Total|Total\s*Due|Amount\s*Due|Balance\s*Due|Gross\s*Total|Total\s*GBP|Total)\s*[:]?\s*(?:£|GBP)?\s*([\d,]+\.\d{2})/i) ||
    0;
  let subtotal =
    extractLabeledAmount(/\b(?:Sub\s*-?\s*total|Net\s*Total|Net\s*Amount|Subtotal)\s*[:]?\s*(?:£|GBP)?\s*([\d,]+\.\d{2})/i) ||
    0;
  let vatAmount =
    extractLabeledAmount(/\b(?:VAT\s*(?:\(20%\)|20%|Total)?|Tax\s*Total)\s*[:]?\s*(?:£|GBP)?\s*([\d,]+\.\d{2})/i) ||
    0;

  // Fallback: scan all £XX.XX numbers in text and take the largest plausible amount as total
  if (totalAmount === 0 && hasSelectableText) {
    const moneyRegex = /(?:£|GBP\s*)([\d,]+\.\d{2})/gi;
    const moneyMatches: number[] = [];
    let mm: RegExpExecArray | null;
    while ((mm = moneyRegex.exec(extractedText)) !== null) {
      const v = parseFloat(mm[1].replace(/,/g, ""));
      if (!isNaN(v) && v > 0 && v < 10_000_000) moneyMatches.push(v);
    }
    if (moneyMatches.length > 0) {
      totalAmount = Math.max(...moneyMatches);
    }
  }

  // Reconcile subtotal, VAT, and total
  if (totalAmount > 0 && subtotal === 0 && vatAmount > 0) {
    subtotal = Number(Math.max(0, totalAmount - vatAmount).toFixed(2));
  } else if (subtotal > 0 && totalAmount === 0) {
    totalAmount = Number((subtotal + vatAmount).toFixed(2));
  } else if (totalAmount > 0 && subtotal === 0 && vatAmount === 0) {
    const mentionsVat = /\bVAT\b|20%|Standard\s*Rate/i.test(extractedText);
    if (mentionsVat && (docType === "bill" || vatRegistered)) {
      subtotal = Number((totalAmount / 1.2).toFixed(2));
      vatAmount = Number((totalAmount - subtotal).toFixed(2));
    } else {
      subtotal = Number(totalAmount.toFixed(2));
    }
  }

  // Extract Counterparty (Supplier or Client)
  let counterpartyName = "";
  const partyPatterns =
    docType === "invoice"
      ? [
          /(?:Bill\s*To|Invoice\s*To|Client|Customer)\s*[:]?\s*\n?\s*([A-Za-z0-9 &.,'-]{3,60})/i,
        ]
      : [
          /(?:From|Supplier|Vendor|Issued\s*By)\s*[:]?\s*\n?\s*([A-Za-z0-9 &.,'-]{3,60})/i,
        ];

  for (const pat of partyPatterns) {
    const m = extractedText.match(pat);
    if (m?.[1]) {
      const candidate = m[1].split("\n")[0].trim();
      if (candidate.length >= 2 && !/^(date|invoice|number|total|£|\d)/i.test(candidate)) {
        counterpartyName = candidate;
        break;
      }
    }
  }

  // Fallback to first clean heading line in PDF (excluding generic labels)
  if (!counterpartyName && lines.length > 0) {
    const firstValid = lines.find(
      (l) =>
        l.length >= 3 &&
        l.length <= 55 &&
        !/^(invoice|tax invoice|receipt|statement|page \d|date|total|vat|bill to|from|£|\d)/i.test(l)
    );
    if (firstValid) counterpartyName = firstValid;
  }

  if (!counterpartyName) {
    counterpartyName =
      cleanCounterpartyFromFilename(fileName) ||
      (docType === "invoice" ? "Uploaded Client Invoice" : "Uploaded Supplier Bill");
  }

  // Determine taxType
  let taxType: UKTaxType = "NONE";
  if (docType === "invoice") {
    taxType = vatAmount > 0 || vatRegistered ? "OUTPUT2" : "NONE";
  } else {
    taxType = vatAmount > 0 ? "INPUT2" : "NONE";
  }

  // Description & UK Nominal Code classification
  const descSnippet =
    lines
      .find(
        (l) =>
          l.length > 8 &&
          l.length < 90 &&
          l !== counterpartyName &&
          !/^(invoice|tax invoice|page|date|due date|subtotal|vat|total|sort code|account)/i.test(l)
      ) || `${docType === "invoice" ? "Sales invoice" : "Supplier invoice"} (${referenceNumber}) — ${fileName}`;

  const classification = classifyTransaction(
    entityId,
    `${counterpartyName} ${descSnippet} ${fileName}`,
    docType === "invoice" ? totalAmount : -totalAmount,
    docType === "invoice" ? "credit" : "debit"
  );

  // Check if PDF is actually a multi-line bank statement
  const statementRows: IngestionStatementRow[] = [];
  if (hasSelectableText) {
    const txLineRegex =
      /(\d{1,2}[/.-]\d{1,2}[/.-]20\d{2}|20\d{2}-\d{2}-\d{2})\s+(.{3,60}?)\s+([+-]?£?[\d,]+\.\d{2})/g;
    let tm: RegExpExecArray | null;
    let idx = 0;
    while ((tm = txLineRegex.exec(extractedText)) !== null && idx < 100) {
      const txDate = normalizeDateString(tm[1]) || issueDate;
      const txDesc = tm[2].trim();
      const rawAmt = tm[3].replace(/[£,]/g, "");
      const numAmt = parseFloat(rawAmt);
      if (!isNaN(numAmt) && numAmt !== 0) {
        const isCredit = numAmt > 0 && !/debit|fee|charge|payment to|dd\b/i.test(txDesc);
        const cls = classifyTransaction(entityId, txDesc, numAmt, isCredit ? "credit" : "debit");
        statementRows.push({
          id: `pdf_row_${Date.now()}_${idx++}`,
          date: txDate,
          description: txDesc,
          counterparty: txDesc.split(/\s+/).slice(0, 3).join(" ") || counterpartyName,
          amount: isCredit ? Math.abs(numAmt) : -Math.abs(numAmt),
          type: isCredit ? "credit" : "debit",
          accountCode: cls.accountCode,
          accountName: cls.accountName,
          taxType: cls.taxType,
          confidence: cls.confidence,
          reasoning: cls.reasoning,
          status: "pending",
          sourceFile: fileName,
        });
      }
    }
  }

  // If this is a single PDF invoice/bill uploaded into the spreadsheet ledger, also provide 1 ready-to-commit row!
  if (statementRows.length === 0) {
    const signedAmount =
      docType === "invoice" ? Math.abs(totalAmount) : -Math.abs(totalAmount);
    statementRows.push({
      id: `pdf_doc_${Date.now()}`,
      date: issueDate,
      description: `${counterpartyName} — ${referenceNumber} (${fileName})`,
      counterparty: counterpartyName,
      amount: signedAmount,
      type: docType === "invoice" ? "credit" : "debit",
      accountCode: classification.accountCode,
      accountName: classification.accountName,
      taxType,
      confidence: hasSelectableText && totalAmount > 0 ? 0.92 : 0.72,
      reasoning: hasSelectableText
        ? `Extracted from PDF document (${fileName}). Verify nominal code and amount before posting.`
        : `Attached PDF (${fileName}). Scanned/image PDF detected — enter or confirm amount before committing.`,
      status: "pending",
      sourceFile: fileName,
      rawReference: referenceNumber,
    });
  }

  return {
    fileName,
    mimeType: mimeType || "application/pdf",
    fileSize: buffer.length,
    docCategory: statementRows.length > 1 ? "statement" : docType,
    extractionMethod: hasSelectableText ? "pdf-text" : "filename-fallback",
    extractedTextPreview: hasSelectableText
      ? extractedText.slice(0, 600)
      : `PDF uploaded (${Math.max(1, Math.round(buffer.length / 1024))} KB). Scanned PDF attached — confirm figures below.`,
    counterpartyName,
    referenceNumber,
    issueDate,
    dueDate,
    subtotal,
    vatAmount,
    totalAmount,
    taxType,
    description: descSnippet,
    suggestedAccountCode: classification.accountCode,
    suggestedAccountName: classification.accountName,
    confidence: hasSelectableText && totalAmount > 0 ? 0.92 : 0.72,
    statementRows,
    hasSelectableText,
  };
}
