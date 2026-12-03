import {
  EntityId,
  IngestionStatementRow,
  UKBankCode,
  UKBankOption,
  UKTaxType,
} from "@/lib/types/accounting";

export const UK_BANKS: UKBankOption[] = [
  {
    code: "tide",
    name: "Tide Banking",
    clearingHouse: "ClearBank / PrePay Solutions",
    defaultSortCode: "04-06-05",
    logoColor: "#002d72",
  },
  {
    code: "starling",
    name: "Starling Bank",
    clearingHouse: "Direct Bank of England Clearing",
    defaultSortCode: "60-83-71",
    logoColor: "#25d366",
  },
  {
    code: "barclays",
    name: "Barclays Bank UK Plc",
    clearingHouse: "Barclays UK Clearing",
    defaultSortCode: "20-45-78",
    logoColor: "#00a3e0",
  },
  {
    code: "monzo",
    name: "Monzo Business",
    clearingHouse: "Monzo Direct Clearing",
    defaultSortCode: "04-00-04",
    logoColor: "#ff3366",
  },
  {
    code: "revolut",
    name: "Revolut Business",
    clearingHouse: "Modulr FS / Revolut UK",
    defaultSortCode: "04-00-75",
    logoColor: "#0075eb",
  },
  {
    code: "hsbc",
    name: "HSBC UK Bank Plc",
    clearingHouse: "HSBC Clearing",
    defaultSortCode: "40-11-18",
    logoColor: "#db0011",
  },
  {
    code: "natwest",
    name: "NatWest / RBS Group",
    clearingHouse: "NatWest Direct Clearing",
    defaultSortCode: "60-00-01",
    logoColor: "#4f2d7f",
  },
  {
    code: "lloyds",
    name: "Lloyds Bank Plc",
    clearingHouse: "Lloyds Banking Group",
    defaultSortCode: "30-90-89",
    logoColor: "#006a4e",
  },
  {
    code: "santander",
    name: "Santander UK Plc",
    clearingHouse: "Santander UK",
    defaultSortCode: "09-01-28",
    logoColor: "#ec0000",
  },
  {
    code: "metro",
    name: "Metro Bank Plc",
    clearingHouse: "Metro Bank Clearing",
    defaultSortCode: "23-05-80",
    logoColor: "#1d428a",
  },
];

export function getDefaultSortCodeForBank(bankName: string): string {
  const lower = bankName.toLowerCase();
  if (lower.includes("tide")) return "04-06-05";
  if (lower.includes("starling")) return "60-83-71";
  if (lower.includes("barclays")) return "20-45-78";
  if (lower.includes("monzo")) return "04-00-04";
  if (lower.includes("revolut")) return "04-00-75";
  if (lower.includes("hsbc")) return "40-11-18";
  if (lower.includes("natwest") || lower.includes("rbs")) return "60-00-01";
  if (lower.includes("lloyds") || lower.includes("halifax")) return "30-90-89";
  if (lower.includes("santander")) return "09-01-28";
  if (lower.includes("metro")) return "23-05-80";
  if (lower.includes("wise")) return "23-14-70";
  return "04-06-05";
}

export interface TransactionClassificationContext {
  from?: string;
  to?: string;
  reference?: string;
  categoryName?: string;
  transactionType?: string;
}

/**
 * Intelligent AI Rule Engine: Classifies raw bank transactions into UK nominal accounts
 * Aligned 100% with chartOfAccounts.ts (LEGACY_WEALTH_ACCOUNTS & MERCIAN_AUTOMATION_ACCOUNTS).
 */
export function classifyTransaction(
  entityId: EntityId,
  description: string,
  amount: number,
  type: "credit" | "debit",
  context?: TransactionClassificationContext
): {
  accountCode: string;
  accountName: string;
  taxType: UKTaxType;
  confidence: number;
  reasoning: string;
  propertyId?: string;
} {
  const from = (context?.from || "").toLowerCase();
  const to = (context?.to || "").toLowerCase();
  const ref = (context?.reference || "").toLowerCase();
  const cat = (context?.categoryName || "").toLowerCase();
  const txType = (context?.transactionType || "").toLowerCase();
  const desc = `${description} ${ref} ${from} ${to}`.toLowerCase();
  const isCredit = type === "credit" || amount > 0;
  const absAmt = Math.abs(amount);

  // ==========================================
  // 1. PROPERTY SPV (legacy_wealth)
  // ==========================================
  if (entityId === "legacy_wealth") {
    // 1A. Director's Loan Account (DLA — 3200): MUST be checked BEFORE rental income!
    // Personal funds injected by Sukhpreet Kaur or repaid to director are NON-TAXABLE.
    const descAndRef = `${description} ${ref}`.toLowerCase();
    const isDirectorTransfer =
      (isCredit && from.includes("sukhpreet")) ||
      (!isCredit && to.includes("sukhpreet")) ||
      descAndRef.includes("sukhpreet") ||
      descAndRef.includes("director fund") ||
      descAndRef.includes("director add") ||
      descAndRef.includes("director loan") ||
      descAndRef.includes("deposit flat") ||
      descAndRef.includes("deed of variation") ||
      descAndRef.includes("ila solicitor") ||
      /\bdla\b/.test(descAndRef) ||
      descAndRef.includes("capital inject") ||
      descAndRef.includes("owner transfer") ||
      descAndRef.includes("personal transfer") ||
      descAndRef.includes("drawings");

    if (isDirectorTransfer) {
      return {
        accountCode: "3200",
        accountName: "Director Loan Account (Sukhpreet Kaur)",
        taxType: "NONE",
        confidence: 0.99,
        reasoning: isCredit
          ? "Director capital injection into SPV (DLA credit). Non-taxable & repayable to Sukhpreet Kaur tax-free."
          : "Director Loan Account repayment/drawing. Non-deductible balance sheet movement.",
      };
    }

    // 1B. Card Refunds / Expense Offsets: MUST be checked BEFORE rental income!
    if (isCredit && (txType.includes("refund") || desc.includes("cardrefund") || desc.includes("refund"))) {
      if (desc.includes("mortgage") || cat.includes("loan")) {
        return {
          accountCode: "7010",
          accountName: "SPV Mortgage Loan Interest (Section 24)",
          taxType: "NONE",
          confidence: 0.97,
          reasoning: "Mortgage lender card refund — offsets mortgage finance cost (not taxable rental income).",
        };
      }
      return {
        accountCode: "7050",
        accountName: "Accountancy, Legal & Compliance Fees",
        taxType: "NONE",
        confidence: 0.92,
        reasoning: "Supplier card refund — offsets operating expense rather than inflating rental turnover.",
      };
    }

    // 1C. Residential Rental Inflows (5000)
    if (
      isCredit ||
      desc.includes("rent") ||
      desc.includes("tenancy") ||
      desc.includes("ast") ||
      desc.includes("standing order") ||
      desc.includes("tenant")
    ) {
      if (isCredit) {
        return {
          accountCode: "5000",
          accountName: "Residential Property Rental Turnover",
          taxType: "EXEMPTOUTPUT",
          confidence: 0.96,
          reasoning: "Residential tenancy rental inflow. FRS 105/102 VAT-exempt property income.",
        };
      }
    }

    // 1D. Property Acquisition & Conveyancing Completion Funds (1000 — Fixed Asset)
    if (
      desc.includes("gardner champion") ||
      desc.includes("completion") ||
      desc.includes("stamp duty") ||
      desc.includes("sdlt") ||
      desc.includes("land registry") ||
      desc.includes("conveyanc") ||
      (absAmt >= 5000 && (desc.includes("solicitor") || desc.includes("lawyers") || desc.includes("property purchase")))
    ) {
      return {
        accountCode: "1000",
        accountName: "Freehold Investment Properties",
        taxType: "NONE",
        confidence: 0.97,
        reasoning: "Property acquisition / solicitor completion & conveyancing cost. Capitalized to Balance Sheet (CGT base cost).",
      };
    }

    // 1E. Capital Enhancements & Structural Additions (1010 — Fixed Asset)
    if (
      desc.includes("refurbishment - structural") ||
      desc.includes("extension") ||
      desc.includes("loft conversion") ||
      desc.includes("architect") ||
      desc.includes("planning") ||
      desc.includes("builder deposit")
    ) {
      return {
        accountCode: "1010",
        accountName: "Capital Enhancements & Additions",
        taxType: "NONE",
        confidence: 0.93,
        reasoning: "Capital improvement enhancing property value; capitalized to Balance Sheet (CGT base cost).",
      };
    }

    // 1F. SPV Mortgage Loan Interest & Lender Fees (7010 — 100% Section 24 Allowable)
    if (
      desc.includes("mortgage") ||
      desc.includes("bm mortgage") ||
      desc.includes("paragon") ||
      desc.includes("shawbrook") ||
      desc.includes("aldermore") ||
      desc.includes("mortgage works") ||
      desc.includes("tmw") ||
      desc.includes("fleet") ||
      desc.includes("keystone") ||
      desc.includes("landbay") ||
      desc.includes("precise") ||
      desc.includes("kent reliance") ||
      desc.includes("loan int") ||
      cat === "loans"
    ) {
      return {
        accountCode: "7010",
        accountName: "SPV Mortgage Loan Interest (Section 24)",
        taxType: "NONE",
        confidence: 0.97,
        reasoning: "Commercial BTL/SPV mortgage finance charge. 100% allowable corporate finance expense.",
      };
    }

    // 1G. Letting Agency & Property Management Fees (7030)
    if (
      desc.includes("openrent") ||
      desc.includes("letting") ||
      desc.includes("agent") ||
      desc.includes("foxtons") ||
      desc.includes("management fee") ||
      desc.includes("dexters") ||
      desc.includes("zoopla") ||
      desc.includes("rightmove") ||
      desc.includes("spareroom")
    ) {
      return {
        accountCode: "7030",
        accountName: "Letting Agency & Management Fees",
        taxType: "NONE",
        confidence: 0.95,
        reasoning: "Letting platform subscription, tenant-find, or managing agent commission.",
      };
    }

    // 1H. Property Maintenance, Repairs & Gas Safety (7020)
    if (
      desc.includes("screwfix") ||
      desc.includes("toolstation") ||
      desc.includes("plumb") ||
      desc.includes("boiler") ||
      desc.includes("gas safe") ||
      desc.includes("cp12") ||
      desc.includes("eicr") ||
      desc.includes("epc") ||
      desc.includes("british gas") ||
      desc.includes("electric") ||
      desc.includes("lock") ||
      desc.includes("drain") ||
      desc.includes("roof") ||
      desc.includes("paint") ||
      desc.includes("handyman") ||
      desc.includes("repair") ||
      desc.includes("maintenance") ||
      desc.includes("wickes") ||
      desc.includes("b&q")
    ) {
      return {
        accountCode: "7020",
        accountName: "Property Maintenance & Gas Safety",
        taxType: "NONE",
        confidence: 0.94,
        reasoning: "Allowable revenue repair or statutory property safety compliance cost.",
      };
    }

    // 1I. Landlord Buildings & Liability Insurance (7040)
    if (
      desc.includes("insurance") ||
      desc.includes("direct line") ||
      desc.includes("simply business") ||
      desc.includes("alan boswell") ||
      desc.includes("aviva") ||
      desc.includes("policy")
    ) {
      return {
        accountCode: "7040",
        accountName: "Landlord Buildings & Liability Insurance",
        taxType: "EXEMPTEXPENSES",
        confidence: 0.96,
        reasoning: "Property insurance premium. IPT included, exempt from UK VAT.",
      };
    }

    // 1J. Accountancy, Legal, Compliance, Postage & Bank Fees (7050)
    if (
      desc.includes("coreadviz") ||
      desc.includes("accountant") ||
      desc.includes("companies house") ||
      desc.includes("cs01") ||
      desc.includes("hmrc") ||
      desc.includes("lawyers online") ||
      desc.includes("solicitor") ||
      desc.includes("legal") ||
      desc.includes("tide") ||
      desc.includes("bank fee") ||
      desc.includes("transaction_fees") ||
      desc.includes("service fee") ||
      desc.includes("post office") ||
      desc.includes("royal mail") ||
      desc.includes("postage") ||
      cat.includes("professional fees") ||
      cat.includes("bank fees") ||
      cat.includes("shipping") ||
      txType === "fee"
    ) {
      return {
        accountCode: "7050",
        accountName: "Accountancy, Legal & Compliance Fees",
        taxType: "NONE",
        confidence: 0.94,
        reasoning: "Allowable SPV professional, legal, statutory filing, postage, or bank fee.",
      };
    }

    // Default Fallback for SPV
    return {
      accountCode: isCredit ? "5000" : "7050",
      accountName: isCredit
        ? "Residential Property Rental Turnover"
        : "Accountancy, Legal & Compliance Fees",
      taxType: isCredit ? "EXEMPTOUTPUT" : "NONE",
      confidence: 0.78,
      reasoning: "General SPV operating cashflow item — review nominal code if needed.",
    };
  }

  // ==========================================
  // 2. AI AUTOMATION AGENCY (mercian_automation)
  // ==========================================
  if (entityId === "mercian_automation") {
    const descAndRef = `${description} ${ref}`.toLowerCase();
    // Owner / Director transfers & ATM drawings -> 3200 (non-taxable)
    // Note: Check description/ref (and From on credits / To on debits) so cardholder Payer column on Revolut card spend (e.g. Vercel) is never misclassified.
    if (
      (isCredit && from.includes("gurtej")) ||
      (!isCredit && to.includes("gurtej")) ||
      /owed\s*money|gurtej|director|capital\s*inject|owner\s*transfer|personal\s*transfer|cash\s*machine|\batm\b|cash\s*withdrawal|drawings/.test(
        descAndRef
      )
    ) {
      return {
        accountCode: "3200",
        accountName: "Director / Owner Capital & Drawings",
        taxType: "NONE",
        confidence: 0.96,
        reasoning: "Owner capital introduction or personal drawing — non-taxable balance sheet transfer.",
      };
    }

    // Client Inflows / Retainers (5000)
    if (isCredit) {
      return {
        accountCode: "5000",
        accountName: "AI Automation Retainers & Consulting",
        taxType: "NONE",
        confidence: 0.96,
        reasoning: "Trading revenue inflow from client invoice or retainer.",
      };
    }

    // Cloud Hosting, AI APIs & Infrastructure (7020)
    if (
      desc.includes("openai") ||
      desc.includes("anthropic") ||
      desc.includes("chatgpt") ||
      desc.includes("claude") ||
      desc.includes("elevenlabs") ||
      desc.includes("vercel") ||
      desc.includes("supabase") ||
      desc.includes("aws") ||
      desc.includes("amazon web") ||
      desc.includes("google cloud") ||
      desc.includes("hetzner") ||
      desc.includes("cloudflare") ||
      desc.includes("github") ||
      desc.includes("digitalocean") ||
      desc.includes("wix") ||
      desc.includes("domain") ||
      desc.includes("hosting")
    ) {
      return {
        accountCode: "7020",
        accountName: "Cloud Hosting, AI APIs & Domains",
        taxType: "INPUT2",
        confidence: 0.98,
        reasoning: "Production hosting, LLM API inference, and infrastructure expenditure.",
      };
    }

    // Subcontractors & External Developers (6000)
    if (
      desc.includes("upwork") ||
      desc.includes("fiverr") ||
      desc.includes("contractor") ||
      desc.includes("developer") ||
      desc.includes("freelance") ||
      desc.includes("engineer fee")
    ) {
      return {
        accountCode: "6000",
        accountName: "Technical Subcontractors & Cost of Sales",
        taxType: "NONE",
        confidence: 0.94,
        reasoning: "External contractor / engineering cost of sales.",
      };
    }

    // SaaS Software Subscriptions & Tools (7030)
    if (
      desc.includes("cursor") ||
      desc.includes("jetbrains") ||
      desc.includes("slack") ||
      desc.includes("notion") ||
      desc.includes("google workspace") ||
      desc.includes("zoom") ||
      desc.includes("figma") ||
      desc.includes("linear") ||
      desc.includes("adobe") ||
      desc.includes("canva") ||
      desc.includes("microsoft") ||
      desc.includes("apple")
    ) {
      return {
        accountCode: "7030",
        accountName: "Software Subscriptions & SaaS Tools",
        taxType: "INPUT2",
        confidence: 0.96,
        reasoning: "Engineering productivity SaaS suite and software licenses.",
      };
    }

    // Accountancy, Legal, Insurance & Bank Fees (7040)
    if (
      desc.includes("starling") ||
      desc.includes("tide") ||
      desc.includes("stripe") ||
      desc.includes("wise") ||
      desc.includes("hmrc") ||
      desc.includes("companies house") ||
      desc.includes("accountant") ||
      desc.includes("solicitor") ||
      desc.includes("insurance")
    ) {
      return {
        accountCode: "7040",
        accountName: "Accountancy, Legal & Bank Charges",
        taxType: "EXEMPTEXPENSES",
        confidence: 0.95,
        reasoning: "Banking, compliance, or professional advisory charge.",
      };
    }

    // Travel & Fuel (7050)
    if (
      desc.includes("train") ||
      desc.includes("uber") ||
      desc.includes("hotel") ||
      desc.includes("travel") ||
      desc.includes("shell") ||
      desc.includes("petrol") ||
      desc.includes("fuel") ||
      desc.includes("parking")
    ) {
      return {
        accountCode: "7050",
        accountName: "Business Travel, Fuel & Subsistence",
        taxType: "INPUT2",
        confidence: 0.92,
        reasoning: "Allowable business travel or transport expenditure.",
      };
    }

    // Default Fallback for Agency
    return {
      accountCode: "7030",
      accountName: "Software Subscriptions & SaaS Tools",
      taxType: "INPUT2",
      confidence: 0.78,
      reasoning: "General trading operating expense.",
    };
  }

  return {
    accountCode: isCredit ? "5000" : "7050",
    accountName: isCredit ? "Revenue / Turnover" : "General Operating Expenses",
    taxType: "NONE",
    confidence: 0.7,
    reasoning: "Default rule match.",
  };
}

function parseMoney(raw?: string): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[£$€,\s]/g, "").trim();
  if (!cleaned) return 0;
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
}

/**
 * Parses raw statement text (CSV, TSV, or structured TXT)
 * Dynamically maps columns by header name so Tide 13-col, Tide 6-col, Starling,
 * Monzo, Barclays, HSBC, Lloyds, NatWest, Revolut, and generic CSVs all parse cleanly.
 */
export function parseStatementText(
  rawText: string,
  entityId: EntityId,
  sourceFile: string = "Statement.csv"
): IngestionStatementRow[] {
  const cleanedText = rawText.replace(/^\uFEFF/, ""); // Strip UTF-8 BOM if present
  const lines = cleanedText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  const rows: IngestionStatementRow[] = [];

  // Parse header row dynamically
  const headerCols = parseCsvLine(lines[0]).map((h) => h.toLowerCase().trim());
  const findCol = (...patterns: string[]): number => {
    for (const p of patterns) {
      const exact = headerCols.findIndex((h) => h === p);
      if (exact !== -1) return exact;
    }
    for (const p of patterns) {
      const partial = headerCols.findIndex((h) => h.includes(p));
      if (partial !== -1) return partial;
    }
    return -1;
  };

  const dateIdx = findCol(
    "date completed (utc)",
    "date started (utc)",
    "transaction date",
    "posted date",
    "completed date",
    "date"
  );
  const txIdIdx = findCol("transaction id", "transferwise id", "feed item uid", "id");
  const descIdx = findCol(
    "transaction description",
    "description",
    "memo",
    "narrative",
    "details",
    "name"
  );
  const refIdx = findCol("payment reference", "reference", "notes and #tags", "ref");
  const fromIdx = findCol("from", "payer", "sender");
  const toIdx = findCol("to", "payee", "recipient", "counter party", "counterparty", "merchant", "name");
  const paidInIdx = findCol("paid in", "money in", "credit amount", "credit", "deposits", "inflow");
  const paidOutIdx = findCol("paid out", "money out", "debit amount", "debit", "withdrawals", "outflow");
  const amountIdx = findCol("amount (gbp)", "total amount", "amount", "value");
  const balanceIdx = findCol("cleared balance", "running balance", "balance (gbp)", "balance");
  const categoryIdx = findCol("category name", "spending category", "subcategory", "category");
  const txTypeIdx = findCol("transaction type", "type");
  const statusIdx = findCol("status");
  const sortCodeIdx = findCol("sort code", "sortcode");
  const acctNumIdx = findCol("account number", "account");

  const headerJoined = headerCols.join(" ");
  const lowerFile = sourceFile.toLowerCase();

  const detectBankName = (): string => {
    if (
      (paidInIdx !== -1 &&
        paidOutIdx !== -1 &&
        (txIdIdx !== -1 || headerJoined.includes("cleared balance") || headerJoined.includes("initiated by"))) ||
      headerJoined.includes("tide") ||
      lowerFile.includes("tide")
    ) {
      return "Tide Banking";
    }
    if (headerJoined.includes("counter party") || headerJoined.includes("spending category") || lowerFile.includes("starling")) {
      return "Starling Bank";
    }
    if (headerJoined.includes("notes and #tags") || headerJoined.includes("emoji") || lowerFile.includes("monzo")) {
      return "Monzo Business";
    }
    if (headerJoined.includes("date started (utc)") || headerJoined.includes("orig currency") || lowerFile.includes("revolut")) {
      return "Revolut Business";
    }
    if (headerJoined.includes("transferwise id") || headerJoined.includes("payment reference") || lowerFile.includes("wise")) {
      return "Wise Business";
    }
    if ((headerJoined.includes("subcategory") && headerJoined.includes("memo")) || lowerFile.includes("barclays")) {
      return "Barclays Bank UK Plc";
    }
    if ((headerJoined.includes("debit amount") && headerJoined.includes("credit amount") && sortCodeIdx !== -1) || lowerFile.includes("lloyds") || lowerFile.includes("halifax")) {
      return "Lloyds Bank Plc";
    }
    if ((headerJoined.includes("account name") && headerJoined.includes("value")) || lowerFile.includes("natwest") || lowerFile.includes("rbs")) {
      return "NatWest / RBS Group";
    }
    if (lowerFile.includes("hsbc")) return "HSBC UK Bank Plc";
    if (lowerFile.includes("santander")) return "Santander UK Plc";
    if (lowerFile.includes("metro")) return "Metro Bank Plc";
    return entityId === "legacy_wealth" ? "Tide Banking" : "Starling Bank";
  };

  const detectedBankName = detectBankName();
  const defaultSortCode = getDefaultSortCodeForBank(detectedBankName);

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const cols = parseCsvLine(line);
    if (cols.length < 3) continue;

    // Skip failed / declined / cancelled transactions if Status column is present
    const statusVal = statusIdx !== -1 ? (cols[statusIdx] || "").toLowerCase().trim() : "";
    if (statusVal && ["failed", "declined", "cancelled", "canceled", "rejected", "reversed"].includes(statusVal)) {
      continue;
    }

    const rawDate = dateIdx !== -1 ? cols[dateIdx] : cols[0];
    const date = normalizeDate(rawDate);

    const rawTxId = txIdIdx !== -1 ? (cols[txIdIdx] || "").replace(/^'+/, "").trim() : "";
    const rawDesc = descIdx !== -1 ? (cols[descIdx] || "").trim() : "";
    const rawRef = refIdx !== -1 ? (cols[refIdx] || "").trim() : "";
    const rawFrom = fromIdx !== -1 ? (cols[fromIdx] || "").trim() : "";
    const rawTo = toIdx !== -1 ? (cols[toIdx] || "").trim() : "";
    const rawCategory = categoryIdx !== -1 ? (cols[categoryIdx] || "").trim() : "";
    const rawTxType = txTypeIdx !== -1 ? (cols[txTypeIdx] || "").trim() : "";
    const rawSortCode = sortCodeIdx !== -1 ? (cols[sortCodeIdx] || "").replace(/^'+/, "").trim() : "";
    const rawAcctNum = acctNumIdx !== -1 ? (cols[acctNumIdx] || "").replace(/^'+/, "").trim() : "";
    const clearedBalance = balanceIdx !== -1 && cols[balanceIdx] ? parseMoney(cols[balanceIdx]) : undefined;

    let amount = 0;
    let type: "credit" | "debit" = "debit";

    if (paidInIdx !== -1 || paidOutIdx !== -1) {
      const paidIn = paidInIdx !== -1 ? parseMoney(cols[paidInIdx]) : 0;
      const paidOut = paidOutIdx !== -1 ? parseMoney(cols[paidOutIdx]) : 0;
      if (paidIn > 0) {
        amount = paidIn;
        type = "credit";
      } else if (paidOut !== 0) {
        amount = -Math.abs(paidOut);
        type = "debit";
      }
    } else if (amountIdx !== -1) {
      const rawAmt = parseMoney(cols[amountIdx]);
      amount = rawAmt;
      type = rawAmt >= 0 ? "credit" : "debit";
    } else {
      // Last-resort generic fallback (Date, Description, Amount)
      const rawAmt = parseMoney(cols[2]);
      amount = rawAmt;
      type = rawAmt >= 0 ? "credit" : "debit";
    }

    if (isNaN(amount) || amount === 0) continue;

    // Build clean, human-readable description & counterparty
    const counterparty =
      (type === "credit" ? rawFrom || rawTo : rawTo || rawFrom) ||
      rawDesc.split(" ref:")[0].trim() ||
      "Counterparty";

    let description = rawDesc;
    if (!description) {
      description = `${counterparty}${rawRef ? ` ref: ${rawRef}` : ""}`.trim() || `${detectedBankName} Transaction`;
    } else if (rawRef && !description.toLowerCase().includes(rawRef.toLowerCase())) {
      description = `${description} (Ref: ${rawRef})`;
    }

    const classification = classifyTransaction(entityId, description, amount, type, {
      from: rawFrom,
      to: rawTo,
      reference: rawRef,
      categoryName: rawCategory,
      transactionType: rawTxType,
    });

    rows.push({
      id: `ingest_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
      date: date || new Date().toISOString().split("T")[0],
      description,
      counterparty,
      amount,
      type,
      accountCode: classification.accountCode,
      accountName: classification.accountName,
      taxType: classification.taxType,
      confidence: classification.confidence,
      reasoning: classification.reasoning,
      status: "pending",
      sourceFile,
      rawReference: rawRef || rawTxId || undefined,
      externalTransactionId: rawTxId || undefined,
      clearedBalance,
      bankCategory: rawCategory || undefined,
      transactionType: rawTxType || undefined,
      bankName: detectedBankName,
      sortCode: rawSortCode || defaultSortCode,
      accountNumber: rawAcctNum || undefined,
    });
  }

  return rows;
}

/**
 * RFC-4180 compliant CSV line splitter.
 * Only double-quotes (") toggle quoted mode so Tide's leading apostrophe ('6afc38ed-...)
 * never corrupts comma-formatted amounts like "67,599.00" or addresses with commas.
 */
function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++; // Skip escaped quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

/**
 * Normalizes dates (YYYY-MM-DD HH:MM:SS, YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY) to standard ISO YYYY-MM-DD
 */
function normalizeDate(rawDate: string): string {
  if (!rawDate) return new Date().toISOString().split("T")[0];
  const cleaned = rawDate.replace(/"/g, "").trim();

  // ISO date with optional time (e.g. Tide "2026-12-02 05:18:42" or "2026-12-02T05:18:42Z")
  const isoMatch = cleaned.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) return isoMatch[1];

  // UK DD/MM/YYYY or DD-MM-YYYY or DD.MM.YYYY with optional time
  const dmyMatch = cleaned.match(/^(\d{1,2})[\/\.-](\d{1,2})[\/\.-](\d{4})/);
  if (dmyMatch) {
    const day = dmyMatch[1].padStart(2, "0");
    const month = dmyMatch[2].padStart(2, "0");
    const year = dmyMatch[3];
    return `${year}-${month}-${day}`;
  }

  // Fallback JS Date parse (e.g. "02 Dec 2026")
  const parsed = new Date(cleaned);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().split("T")[0];
  }

  return cleaned || new Date().toISOString().split("T")[0];
}

/**
 * Generates an instant high-fidelity demonstration batch tailored for each entity
 */
export function generateDemoBatch(entityId: EntityId): IngestionStatementRow[] {
  const now = new Date();
  const curMonth = (mOffset: number) => {
    const d = new Date(now.getFullYear(), now.getMonth() - mOffset, 15);
    return d.toISOString().split("T")[0];
  };

  if (entityId === "legacy_wealth") {
    // Property SPV demo transactions through Tide Banking
    const items = [
      {
        date: curMonth(0),
        desc: "STANDING ORDER T Kaur - 14 High Street Flat 1 Monthly Rent",
        amount: 1450.0,
        type: "credit" as const,
      },
      {
        date: curMonth(0),
        desc: "STANDING ORDER M Davies - 22 Victoria Road AST Rent",
        amount: 1750.0,
        type: "credit" as const,
      },
      {
        date: curMonth(0),
        desc: "DIRECT DEBIT Paragon Mortgages Ltd - Account 839201 Buy To Let Interest",
        amount: -680.0,
        type: "debit" as const,
      },
      {
        date: curMonth(0),
        desc: "DIRECT DEBIT Shawbrook Bank Commercial Loan - BTL Loan Interest",
        amount: -540.0,
        type: "debit" as const,
      },
      {
        date: curMonth(1),
        desc: "CARD PAYMENT Screwfix Direct - Central Heating Thermostat & Pipes",
        amount: -185.5,
        type: "debit" as const,
      },
      {
        date: curMonth(1),
        desc: "FASTER PAYMENT British Gas Gas Safe Boiler Inspection & CP12 Certificate",
        amount: -120.0,
        type: "debit" as const,
      },
      {
        date: curMonth(1),
        desc: "DIRECT DEBIT Direct Line Landlord Insurance Buildings & Rent Guarantee",
        amount: -84.2,
        type: "debit" as const,
      },
      {
        date: curMonth(2),
        desc: "TIDE BUSINESS ACCOUNT MONTHLY SERVICE FEE",
        amount: -9.99,
        type: "debit" as const,
      },
    ];

    return items.map((it, idx) => {
      const cls = classifyTransaction(entityId, it.desc, it.amount, it.type);
      return {
        id: `demo_spv_${idx}_${Date.now()}`,
        date: it.date,
        description: it.desc,
        counterparty: it.desc.split(" ")[0],
        amount: it.amount,
        type: it.type,
        accountCode: cls.accountCode,
        accountName: cls.accountName,
        taxType: cls.taxType,
        confidence: cls.confidence,
        reasoning: cls.reasoning,
        status: "pending",
        sourceFile: "Tide_Bank_Statement_2025.csv",
      };
    });
  } else {
    // AI Automation Agency demo transactions through Starling Bank
    const items = [
      {
        date: curMonth(0),
        desc: "FASTER PAYMENT Echelon Systems - Monthly AI Systems Engineering Retainer",
        amount: 6000.0,
        type: "credit" as const,
      },
      {
        date: curMonth(0),
        desc: "STRIPE PAYOUT Apex Global - Autonomous Workflow Infrastructure License",
        amount: 4500.0,
        type: "credit" as const,
      },
      {
        date: curMonth(0),
        desc: "CARD PAYMENT OpenAI LLC - GPT-4o & Embedding API Token Inference",
        amount: -482.4,
        type: "debit" as const,
      },
      {
        date: curMonth(0),
        desc: "CARD PAYMENT Anthropic PBC - Claude 3.7 Sonnet Inference Workflows",
        amount: -320.0,
        type: "debit" as const,
      },
      {
        date: curMonth(1),
        desc: "CARD PAYMENT Vercel Inc - Enterprise Cloud Hosting & Edge Functions",
        amount: -140.0,
        type: "debit" as const,
      },
      {
        date: curMonth(1),
        desc: "CARD PAYMENT Supabase Inc - PostgreSQL Vector Database Cluster",
        amount: -75.0,
        type: "debit" as const,
      },
      {
        date: curMonth(1),
        desc: "FASTER PAYMENT Lead Full-Stack TypeScript Subcontractor Milestone 1",
        amount: -1800.0,
        type: "debit" as const,
      },
      {
        date: curMonth(2),
        desc: "CARD PAYMENT Cursor AI - IDE Autonomous Coding Subscriptions",
        amount: -80.0,
        type: "debit" as const,
      },
      {
        date: curMonth(2),
        desc: "STRIPE TRANSACTION PROCESSING FEE - Payout Deductions",
        amount: -64.5,
        type: "debit" as const,
      },
    ];

    return items.map((it, idx) => {
      const cls = classifyTransaction(entityId, it.desc, it.amount, it.type);
      return {
        id: `demo_mwa_${idx}_${Date.now()}`,
        date: it.date,
        description: it.desc,
        counterparty: it.desc.split(" ")[0],
        amount: it.amount,
        type: it.type,
        accountCode: cls.accountCode,
        accountName: cls.accountName,
        taxType: cls.taxType,
        confidence: cls.confidence,
        reasoning: cls.reasoning,
        status: "pending",
        sourceFile: "Starling_Statement_2025.csv",
      };
    });
  }
}
