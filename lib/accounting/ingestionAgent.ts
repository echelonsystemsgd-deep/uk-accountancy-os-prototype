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

/**
 * Intelligent AI Rule Engine: Classifies raw bank transactions into UK nominal accounts
 */
export function classifyTransaction(
  entityId: EntityId,
  description: string,
  amount: number,
  type: "credit" | "debit"
): {
  accountCode: string;
  accountName: string;
  taxType: UKTaxType;
  confidence: number;
  reasoning: string;
  propertyId?: string;
} {
  const desc = description.toLowerCase();
  const isCredit = type === "credit" || amount > 0;

  // ==========================================
  // 1. PROPERTY SPV (legacy_wealth)
  // ==========================================
  if (entityId === "legacy_wealth") {
    // Rental Inflows
    if (
      isCredit ||
      desc.includes("rent") ||
      desc.includes("tenancy") ||
      desc.includes("ast") ||
      desc.includes("standing order") ||
      desc.includes("tenant")
    ) {
      return {
        accountCode: "4000",
        accountName: "Rental Income - Residential Portfolios",
        taxType: "EXEMPTOUTPUT",
        confidence: 0.98,
        reasoning: "Matched residential tenancy rental payment. FRS 102 VAT-exempt income.",
      };
    }

    // Mortgage Interest (Paragon, Shawbrook, Aldermore, The Mortgage Works, Fleet, etc.)
    if (
      desc.includes("mortgage") ||
      desc.includes("paragon") ||
      desc.includes("shawbrook") ||
      desc.includes("aldermore") ||
      desc.includes("mortgage works") ||
      desc.includes("tmw") ||
      desc.includes("fleet") ||
      desc.includes("keystone") ||
      desc.includes("loan int")
    ) {
      return {
        accountCode: "8000",
        accountName: "Mortgage & Commercial Loan Interest (S24 SPV Relief)",
        taxType: "NONE",
        confidence: 0.97,
        reasoning: "Identified commercial buy-to-let mortgage interest. 100% corporation tax relief for corporate SPVs.",
      };
    }

    // Property Repairs & Maintenance (Screwfix, British Gas, Plumber, Handyman)
    if (
      desc.includes("screwfix") ||
      desc.includes("toolstation") ||
      desc.includes("plumb") ||
      desc.includes("boiler") ||
      desc.includes("gas safe") ||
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
        accountCode: "7200",
        accountName: "Property Repairs, Maintenance & Refurbishment",
        taxType: "NONE",
        confidence: 0.94,
        reasoning: "Allowable revenue repair expense under HMRC property business income manual.",
      };
    }

    // Landlord & Property Insurance
    if (
      desc.includes("insurance") ||
      desc.includes("direct line") ||
      desc.includes("simply business") ||
      desc.includes("alan boswell") ||
      desc.includes("aviva") ||
      desc.includes("policy")
    ) {
      return {
        accountCode: "7030",
        accountName: "Landlord, Building & Rent Guarantee Insurance",
        taxType: "EXEMPTEXPENSES",
        confidence: 0.96,
        reasoning: "Property insurance premium. IPT included, exempt from UK VAT.",
      };
    }

    // Letting Agent & Property Management Fees
    if (
      desc.includes("letting") ||
      desc.includes("agent") ||
      desc.includes("openrent") ||
      desc.includes("foxtons") ||
      desc.includes("management fee") ||
      desc.includes("dexters") ||
      desc.includes("zoopla") ||
      desc.includes("rightmove")
    ) {
      return {
        accountCode: "7020",
        accountName: "Letting Agency & Property Management Fees",
        taxType: "NONE",
        confidence: 0.93,
        reasoning: "Third-party managing agent commission & tenant find fees.",
      };
    }

    // Ground Rent & Service Charges
    if (
      desc.includes("ground rent") ||
      desc.includes("service charge") ||
      desc.includes("freeholder") ||
      desc.includes("managing agents")
    ) {
      return {
        accountCode: "7040",
        accountName: "Ground Rent & Leasehold Service Charges",
        taxType: "NONE",
        confidence: 0.95,
        reasoning: "Contractual leasehold charges paid to superior landlord.",
      };
    }

    // Capital Property Additions
    if (
      desc.includes("refurbishment - structural") ||
      desc.includes("extension") ||
      desc.includes("loft conversion") ||
      desc.includes("architect") ||
      desc.includes("planning") ||
      desc.includes("builder deposit")
    ) {
      return {
        accountCode: "1100",
        accountName: "Freehold / Leasehold Property Asset Additions",
        taxType: "NONE",
        confidence: 0.91,
        reasoning: "Capital improvement enhancing property asset value; capitalized to Balance Sheet.",
      };
    }

    // Bank Charges (Tide / ClearBank)
    if (desc.includes("tide") || desc.includes("bank fee") || desc.includes("service fee")) {
      return {
        accountCode: "7070",
        accountName: "Bank Account & Transaction Service Charges",
        taxType: "EXEMPTEXPENSES",
        confidence: 0.95,
        reasoning: "Tide banking platform subscription or clearing fee.",
      };
    }

    // Accountancy & Compliance
    if (desc.includes("accountant") || desc.includes("companies house") || desc.includes("hmrc")) {
      return {
        accountCode: "7050",
        accountName: "Accountancy, Audit & Statutory Filing Fees",
        taxType: "NONE",
        confidence: 0.92,
        reasoning: "Statutory filing or certified accountant audit expense.",
      };
    }

    // Default Fallback for SPV
    return {
      accountCode: isCredit ? "4000" : "7900",
      accountName: isCredit ? "Rental Income - Residential Portfolios" : "Sundry Property Expenses",
      taxType: "NONE",
      confidence: 0.75,
      reasoning: "General property operation cashflow item.",
    };
  }

  // ==========================================
  // 2. AI AUTOMATION AGENCY (mercian_automation)
  // ==========================================
  if (entityId === "mercian_automation") {
    // Client Inflows / Retainers
    if (
      isCredit ||
      desc.includes("retainer") ||
      desc.includes("invoice") ||
      desc.includes("consulting") ||
      desc.includes("software dev") ||
      desc.includes("automation fee")
    ) {
      return {
        accountCode: "4000",
        accountName: "AI Systems & Autonomous Workflow Retainers",
        taxType: "OUTPUT2", // 20% Standard UK VAT
        confidence: 0.98,
        reasoning: "B2B AI engineering service delivery. Standard 20% UK VAT applicable.",
      };
    }

    // AI API Providers & Token Usage
    if (
      desc.includes("openai") ||
      desc.includes("anthropic") ||
      desc.includes("chatgpt") ||
      desc.includes("claude") ||
      desc.includes("elevenlabs") ||
      desc.includes("midjourney") ||
      desc.includes("perplexity") ||
      desc.includes("replicate") ||
      desc.includes("deepseek") ||
      desc.includes("cohere")
    ) {
      return {
        accountCode: "7010",
        accountName: "Cloud Infrastructure, LLM APIs & Compute",
        taxType: "INPUT2", // 20% VAT recoverable / reverse charge
        confidence: 0.99,
        reasoning: "Core AI token inference and LLM engine expenditure. R&D qualifying cost.",
      };
    }

    // Cloud Compute, Servers & Database Infrastructure
    if (
      desc.includes("vercel") ||
      desc.includes("supabase") ||
      desc.includes("aws") ||
      desc.includes("amazon web") ||
      desc.includes("google cloud") ||
      desc.includes("hetzner") ||
      desc.includes("cloudflare") ||
      desc.includes("runpod") ||
      desc.includes("lambda labs") ||
      desc.includes("github") ||
      desc.includes("digitalocean")
    ) {
      return {
        accountCode: "7010",
        accountName: "Cloud Infrastructure, LLM APIs & Compute",
        taxType: "INPUT2",
        confidence: 0.98,
        reasoning: "Production hosting, vector database, and high-performance server clusters.",
      };
    }

    // Subcontractors & External Developers
    if (
      desc.includes("upwork") ||
      desc.includes("fiverr") ||
      desc.includes("contractor") ||
      desc.includes("developer") ||
      desc.includes("freelance") ||
      desc.includes("engineer fee")
    ) {
      return {
        accountCode: "7020",
        accountName: "Technical Subcontractors & Senior Engineering",
        taxType: "NONE",
        confidence: 0.94,
        reasoning: "Specialist software developer or external prompt engineer subcontractor.",
      };
    }

    // SaaS Software Subscriptions & Tools
    if (
      desc.includes("cursor") ||
      desc.includes("jetbrains") ||
      desc.includes("slack") ||
      desc.includes("notion") ||
      desc.includes("google workspace") ||
      desc.includes("zoom") ||
      desc.includes("figma") ||
      desc.includes("linear") ||
      desc.includes("loom")
    ) {
      return {
        accountCode: "7010",
        accountName: "Cloud Infrastructure, LLM APIs & Compute",
        taxType: "INPUT2",
        confidence: 0.96,
        reasoning: "Engineering productivity SaaS suite and developer tooling.",
      };
    }

    // Banking & Stripe Processing Fees
    if (
      desc.includes("starling") ||
      desc.includes("stripe") ||
      desc.includes("wise") ||
      desc.includes("merchant fee")
    ) {
      return {
        accountCode: "7070",
        accountName: "Bank Charges & Stripe Payment Processing Fees",
        taxType: "EXEMPTEXPENSES",
        confidence: 0.97,
        reasoning: "Card gateway processing and Starling corporate treasury fee.",
      };
    }

    // Marketing & Advertising
    if (
      desc.includes("google ads") ||
      desc.includes("meta ads") ||
      desc.includes("linkedin") ||
      desc.includes("advertising")
    ) {
      return {
        accountCode: "7030",
        accountName: "Digital Marketing, Lead Generation & Outreach",
        taxType: "INPUT2",
        confidence: 0.95,
        reasoning: "Client acquisition campaign media spend.",
      };
    }

    // Director Draw or Travel
    if (desc.includes("train") || desc.includes("uber") || desc.includes("hotel") || desc.includes("travel")) {
      return {
        accountCode: "7060",
        accountName: "Client Travel, Subsistence & Transport",
        taxType: "INPUT2",
        confidence: 0.91,
        reasoning: "Commercial client meeting travel expense.",
      };
    }

    // Default Fallback for Agency
    return {
      accountCode: isCredit ? "4000" : "7900",
      accountName: isCredit ? "AI Systems & Autonomous Workflow Retainers" : "General Operating Expenses",
      taxType: isCredit ? "OUTPUT2" : "INPUT2",
      confidence: 0.78,
      reasoning: "General trading activity line item.",
    };
  }

  return {
    accountCode: isCredit ? "4000" : "7010",
    accountName: "General Account",
    taxType: "NONE",
    confidence: 0.7,
    reasoning: "Default rule match.",
  };
}

/**
 * Parses raw statement text (CSV, TSV, or structured TXT)
 */
export function parseStatementText(
  rawText: string,
  entityId: EntityId,
  sourceFile: string = "Statement.csv"
): IngestionStatementRow[] {
  const lines = rawText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return [];

  const rows: IngestionStatementRow[] = [];

  // Identify header columns
  const header = lines[0].toLowerCase();
  const isTide = header.includes("paid in") || header.includes("paid out") || header.includes("tide");
  const isStarling = header.includes("counter party") || header.includes("spending category");

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Simple CSV parser handling quotes
    const cols = parseCsvLine(line);
    if (cols.length < 3) continue;

    let date = "";
    let description = "";
    let amount = 0;
    let type: "credit" | "debit" = "debit";

    if (isTide) {
      // Tide format: Date, Transaction Type, Description, Paid In, Paid Out, Balance
      date = normalizeDate(cols[0]);
      description = cols[2] || cols[1] || "Tide Banking Transaction";
      const paidIn = parseFloat(cols[3]?.replace(/[^0-9.-]/g, "") || "0");
      const paidOut = parseFloat(cols[4]?.replace(/[^0-9.-]/g, "") || "0");

      if (paidIn > 0) {
        amount = paidIn;
        type = "credit";
      } else {
        amount = -Math.abs(paidOut);
        type = "debit";
      }
    } else if (isStarling) {
      // Starling format: Date, Counter Party, Reference, Type, Amount (GBP), Balance (GBP), Spending Category
      date = normalizeDate(cols[0]);
      const counterparty = cols[1] || "";
      const ref = cols[2] || "";
      description = `${counterparty} ${ref}`.trim() || "Starling Bank Transaction";
      const rawAmt = parseFloat(cols[4]?.replace(/[^0-9.-]/g, "") || "0");
      amount = rawAmt;
      type = rawAmt >= 0 ? "credit" : "debit";
    } else {
      // Generic format
      date = normalizeDate(cols[0]);
      description = cols[1] || "Bank Transaction";
      const amtStr = cols[2]?.replace(/[^0-9.-]/g, "") || "0";
      const parsedAmt = parseFloat(amtStr);
      amount = parsedAmt;
      type = parsedAmt >= 0 ? "credit" : "debit";
    }

    if (isNaN(amount) || amount === 0) continue;

    const classification = classifyTransaction(
      entityId,
      description,
      amount,
      type
    );

    rows.push({
      id: `ingest_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 4)}`,
      date: date || new Date().toISOString().split("T")[0],
      description,
      counterparty: description.split(" ")[0] || "Counterparty",
      amount,
      type,
      accountCode: classification.accountCode,
      accountName: classification.accountName,
      taxType: classification.taxType,
      confidence: classification.confidence,
      reasoning: classification.reasoning,
      status: "pending",
      sourceFile,
    });
  }

  return rows;
}

/**
 * Split CSV line taking quotes into account
 */
function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"' || char === "'") {
      inQuotes = !inQuotes;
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
 * Normalizes dates (DD/MM/YYYY, YYYY-MM-DD, DD-MM-YYYY) to standard ISO YYYY-MM-DD
 */
function normalizeDate(rawDate: string): string {
  if (!rawDate) return new Date().toISOString().split("T")[0];
  const cleaned = rawDate.replace(/"/g, "").trim();

  // If already YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) return cleaned;

  // If DD/MM/YYYY or DD-MM-YYYY
  const dmyMatch = cleaned.match(/^(\d{1,2})[\/\.-](\d{1,2})[\/\.-](\d{4})$/);
  if (dmyMatch) {
    const day = dmyMatch[1].padStart(2, "0");
    const month = dmyMatch[2].padStart(2, "0");
    const year = dmyMatch[3];
    return `${year}-${month}-${day}`;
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
