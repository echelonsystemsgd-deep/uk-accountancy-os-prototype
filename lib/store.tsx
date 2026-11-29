"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import {
  EntityId,
  AccountingEntity,
  NominalAccount,
  SalesInvoice,
  SupplierBill,
  BankAccount,
  BankFeedTransaction,
  JournalEntry,
  UKTaxType,
  DLAEntry,
  PropertyAsset,
} from "./types/accounting";
import {
  LEGACY_WEALTH_ACCOUNTS,
  MERCIAN_AUTOMATION_ACCOUNTS,
} from "./accounting/chartOfAccounts";

// Entity Definitions
export const ENTITY_PROFILES: Record<EntityId, AccountingEntity> = {
  legacy_wealth: {
    id: "legacy_wealth",
    name: "Sukhpreet Kaur Legacy Wealth Limited",
    legalName: "SUKHPREET KAUR LEGACY WEALTH LIMITED",
    companyNumber: "15984210",
    entityType: "spv_property",
    tagline: "SPV Property Investment & Section 24 Asset Holding Vehicle",
    vatRegistered: false,
    currency: "GBP",
    financialYearEndMonth: 3,
    incorporationDate: "2024-09-24",
    registeredOffice: "Berkshire, United Kingdom",
    primaryDirector: "Sukhpreet Kaur",
  },
  mercian_automation: {
    id: "mercian_automation",
    name: "Mercian Wealth Automation",
    legalName: "MERCIAN WEALTH AUTOMATION LIMITED",
    companyNumber: "16029415",
    entityType: "trading_agency",
    tagline: "Autonomous Workflow Engineering & AI Systems Infrastructure",
    vatRegistered: true,
    vatNumber: "GB 482 9102 73",
    vatScheme: "standard_20",
    currency: "GBP",
    financialYearEndMonth: 5,
    incorporationDate: "2023-05-12",
    registeredOffice: "Berkshire, United Kingdom",
    primaryDirector: "Commercial Practice Director",
  },
};

// Initial Seed Data for Sukhpreet Kaur Legacy Wealth Ltd
const INITIAL_PROPERTIES: PropertyAsset[] = [
  {
    id: "prop_1",
    entityId: "legacy_wealth",
    addressLine1: "14 High Street",
    city: "Reading",
    postcode: "RG1 2LU",
    purchaseDate: "2024-11-15",
    purchasePrice: 285000,
    currentValuation: 310000,
    monthlyRent: 1750,
    mortgageLender: "Paragon Bank SPV Finance",
    mortgageBalance: 195000,
    monthlyMortgagePayment: 980,
    monthlyMortgageInterest: 790,
    tenantName: "Dr. Alistair Vance",
    tenancyStart: "2025-01-01",
    tenancyEnd: "2026-12-31",
    depositSchemeRef: "DPS-992014-2025",
    rentStatus: "current",
    capitalAdditionsTotal: 18500,
  },
  {
    id: "prop_2",
    entityId: "legacy_wealth",
    addressLine1: "Flat 3, Victoria Court, 28 Windsor Road",
    city: "Slough",
    postcode: "SL1 2DX",
    purchaseDate: "2025-02-10",
    purchasePrice: 240000,
    currentValuation: 255000,
    monthlyRent: 1450,
    mortgageLender: "Shawbrook Commercial",
    mortgageBalance: 168000,
    monthlyMortgagePayment: 840,
    monthlyMortgageInterest: 690,
    tenantName: "Marcus Sterling",
    tenancyStart: "2025-03-01",
    tenancyEnd: "2027-02-28",
    depositSchemeRef: "DPS-883921-2025",
    rentStatus: "current",
    capitalAdditionsTotal: 12000,
  },
  {
    id: "prop_3",
    entityId: "legacy_wealth",
    addressLine1: "82 Elmshurst Drive (HMO 5-Bed)",
    city: "Birmingham",
    postcode: "B15 2TR",
    purchaseDate: "2025-06-20",
    purchasePrice: 260000,
    currentValuation: 285000,
    monthlyRent: 2450,
    mortgageLender: "Aldermore Commercial Mortgages",
    mortgageBalance: 182000,
    monthlyMortgagePayment: 1120,
    monthlyMortgageInterest: 910,
    tenantName: "Professional Sharers (5 ASTs)",
    tenancyStart: "2025-07-01",
    tenancyEnd: "2026-06-30",
    depositSchemeRef: "DPS-774019-2025",
    rentStatus: "current",
    capitalAdditionsTotal: 22000,
  },
];

const INITIAL_BANK_ACCOUNTS: BankAccount[] = [
  {
    id: "bank_lw_1",
    entityId: "legacy_wealth",
    name: "Barclays Business Current Account",
    bankName: "Barclays Bank UK Plc",
    accountNumber: "83920194",
    sortCode: "20-45-78",
    type: "current",
    balance: 34820.5,
    currency: "GBP",
  },
  {
    id: "bank_lw_2",
    entityId: "legacy_wealth",
    name: "Property Maintenance & Sinking Reserve",
    bankName: "Barclays Bank UK Plc",
    accountNumber: "91028471",
    sortCode: "20-45-78",
    type: "reserve",
    balance: 15000.0,
    currency: "GBP",
  },
  {
    id: "bank_mwa_1",
    entityId: "mercian_automation",
    name: "Barclays Trading Current Account",
    bankName: "Barclays Bank UK Plc",
    accountNumber: "47382910",
    sortCode: "20-45-80",
    type: "current",
    balance: 48920.0,
    currency: "GBP",
  },
  {
    id: "bank_mwa_2",
    entityId: "mercian_automation",
    name: "Stripe Settlement Clearing",
    bankName: "Stripe Payments Europe",
    accountNumber: "STRIPE-GBP-01",
    sortCode: "00-00-00",
    type: "clearing",
    balance: 8400.0,
    currency: "GBP",
  },
  {
    id: "bank_mwa_3",
    entityId: "mercian_automation",
    name: "Corporation Tax & VAT Treasury Reserve",
    bankName: "Barclays Bank UK Plc",
    accountNumber: "55829104",
    sortCode: "20-45-80",
    type: "reserve",
    balance: 22500.0,
    currency: "GBP",
  },
];

const INITIAL_INVOICES: SalesInvoice[] = [
  {
    id: "inv_1",
    entityId: "mercian_automation",
    invoiceNumber: "MWA-2026-001",
    customerName: "Echelon Capital Ltd",
    customerEmail: "billing@echeloncapital.co.uk",
    customerAddress: "100 Innovation Way, Reading, Berkshire, RG1 1AX",
    issueDate: "2026-11-15",
    dueDate: "2026-11-29",
    status: "paid",
    lineAmountTypes: "Exclusive",
    lines: [
      {
        id: "line_1",
        description: "Enterprise Automation Engine & Direct Dispatch Pipeline",
        quantity: 1,
        unitAmount: 4500,
        accountCode: "5000",
        taxType: "OUTPUT2",
        netAmount: 4500,
        taxAmount: 900,
        totalAmount: 5400,
      },
    ],
    subtotal: 4500,
    totalTax: 900,
    totalAmount: 5400,
    amountPaid: 5400,
    balanceDue: 0,
    notes: "Settled via BACS direct transfer. Thank you for your business.",
  },
  {
    id: "inv_2",
    entityId: "mercian_automation",
    invoiceNumber: "MWA-2026-002",
    customerName: "Apex Logistics UK Ltd",
    customerEmail: "accounts@apexlogistics.co.uk",
    customerAddress: "Freight House, Southampton, SO14 3TJ",
    issueDate: "2026-11-20",
    dueDate: "2026-12-04",
    status: "issued",
    lineAmountTypes: "Exclusive",
    lines: [
      {
        id: "line_2",
        description: "Monthly Autonomous Fleet Dispatch System Maintenance",
        quantity: 1,
        unitAmount: 3500,
        accountCode: "5000",
        taxType: "OUTPUT2",
        netAmount: 3500,
        taxAmount: 700,
        totalAmount: 4200,
      },
    ],
    subtotal: 3500,
    totalTax: 700,
    totalAmount: 4200,
    amountPaid: 0,
    balanceDue: 4200,
    notes: "Payment terms: Net 14 Days. Please remit to Barclays Account: 47382910.",
  },
  {
    id: "inv_3",
    entityId: "legacy_wealth",
    invoiceNumber: "RENT-2026-NOV-01",
    customerName: "Dr. Alistair Vance (14 High St)",
    customerEmail: "a.vance@royalberks.nhs.uk",
    customerAddress: "14 High Street, Reading, RG1 2LU",
    issueDate: "2026-11-01",
    dueDate: "2026-11-01",
    status: "paid",
    lineAmountTypes: "NoTax",
    lines: [
      {
        id: "line_3",
        description: "Contractual Residential Rental Collection - November 2026",
        quantity: 1,
        unitAmount: 1750,
        accountCode: "5000",
        taxType: "EXEMPTOUTPUT",
        netAmount: 1750,
        taxAmount: 0,
        totalAmount: 1750,
      },
    ],
    subtotal: 1750,
    totalTax: 0,
    totalAmount: 1750,
    amountPaid: 1750,
    balanceDue: 0,
    notes: "Rent collected under 24-month AST agreement.",
  },
];

const INITIAL_BILLS: SupplierBill[] = [
  {
    id: "bill_1",
    entityId: "legacy_wealth",
    billNumber: "GAS-CERT-2026",
    supplierName: "Thames Valley Heating & Gas Ltd",
    issueDate: "2026-11-18",
    dueDate: "2026-12-02",
    status: "approved",
    lines: [
      {
        id: "bline_1",
        description: "CP12 Landlord Gas Safety Certificate & Boiler Service (14 High St)",
        accountCode: "7020",
        amount: 220,
        taxType: "INPUT2",
        taxAmount: 44,
        propertyId: "prop_1",
      },
    ],
    subtotal: 220,
    totalTax: 44,
    totalAmount: 264,
    amountPaid: 0,
    balanceDue: 264,
  },
  {
    id: "bill_2",
    entityId: "mercian_automation",
    billNumber: "AWS-GB-884920",
    supplierName: "Amazon Web Services EMEA SARL",
    issueDate: "2026-11-20",
    dueDate: "2026-12-04",
    status: "paid",
    lines: [
      {
        id: "bline_2",
        description: "Dedicated Cloud GPU VPC & RDS PostgreSQL Infrastructure",
        accountCode: "7020",
        amount: 380,
        taxType: "INPUT2",
        taxAmount: 76,
      },
    ],
    subtotal: 380,
    totalTax: 76,
    totalAmount: 456,
    amountPaid: 456,
    balanceDue: 0,
  },
];

const INITIAL_BANK_FEED: BankFeedTransaction[] = [
  {
    id: "tx_1",
    bankAccountId: "bank_mwa_1",
    entityId: "mercian_automation",
    date: "2026-11-28",
    description: "FASTER PAYMENTS RECEIPT - ECHELON CAPITAL LTD",
    amount: 5400,
    type: "credit",
    status: "reconciled",
    matchedInvoiceId: "inv_1",
  },
  {
    id: "tx_2",
    bankAccountId: "bank_mwa_1",
    entityId: "mercian_automation",
    date: "2026-11-27",
    description: "DIRECT DEBIT - ANTHROPIC CLAUDE API TOKENS",
    amount: -185,
    type: "debit",
    status: "unreconciled",
    suggestedAccountCode: "7010",
    confidenceScore: 0.98,
  },
  {
    id: "tx_3",
    bankAccountId: "bank_lw_1",
    entityId: "legacy_wealth",
    date: "2026-11-25",
    description: "STANDING ORDER - DR A VANCE RENT 14 HIGH ST",
    amount: 1750,
    type: "credit",
    status: "reconciled",
    matchedInvoiceId: "inv_3",
  },
  {
    id: "tx_4",
    bankAccountId: "bank_lw_1",
    entityId: "legacy_wealth",
    date: "2026-11-22",
    description: "DIRECT DEBIT - PARAGON BANK SPV MORTGAGE 14 HIGH ST",
    amount: -980,
    type: "debit",
    status: "unreconciled",
    suggestedAccountCode: "7010",
    confidenceScore: 0.95,
  },
];

const INITIAL_DLA_ENTRIES: DLAEntry[] = [
  {
    id: "dla_1",
    entityId: "legacy_wealth",
    date: "2024-11-10",
    description: "Director personal capital introduced for 14 High St acquisition deposit & SDLT",
    type: "injection",
    direction: "inflow_to_company",
    amount: 85000,
    runningBalance: 85000,
    reference: "BARCLAYS-PERS-TRANS-01",
  },
  {
    id: "dla_2",
    entityId: "legacy_wealth",
    date: "2025-02-05",
    description: "Director capital injected for Flat 3 Victoria Court acquisition",
    type: "injection",
    direction: "inflow_to_company",
    amount: 72000,
    runningBalance: 157000,
    reference: "BARCLAYS-PERS-TRANS-02",
  },
  {
    id: "dla_3",
    entityId: "legacy_wealth",
    date: "2025-06-15",
    description: "Director capital injected for Elmshurst Drive HMO acquisition deposit",
    type: "injection",
    direction: "inflow_to_company",
    amount: 38000,
    runningBalance: 195000,
    reference: "BARCLAYS-PERS-TRANS-03",
  },
  {
    id: "dla_4",
    entityId: "legacy_wealth",
    date: "2026-04-10",
    description: "Tax-free DLA principal repayment to Sukhpreet Kaur personal account",
    type: "repayment",
    direction: "outflow_to_director",
    amount: 10000,
    runningBalance: 185000,
    reference: "DLA-REPAY-01",
  },
  {
    id: "dla_5",
    entityId: "mercian_automation",
    date: "2024-05-15",
    description: "Initial Director seed working capital introduced",
    type: "injection",
    direction: "inflow_to_company",
    amount: 30000,
    runningBalance: 30000,
    reference: "MWA-DIR-SEED",
  },
  {
    id: "dla_6",
    entityId: "mercian_automation",
    date: "2025-12-20",
    description: "Director capital withdrawal (tax-free debt repayment)",
    type: "repayment",
    direction: "outflow_to_director",
    amount: 6000,
    runningBalance: 24000,
    reference: "MWA-DLA-DRAW-01",
  },
];

const INITIAL_JOURNALS: JournalEntry[] = [
  {
    id: "jnl_1",
    entityId: "legacy_wealth",
    docNumber: "MJ-2026-001",
    date: "2026-11-01",
    narration: "Accrued Property Management & AST Tenancy Setup Fees",
    status: "posted",
    totalDebit: 450,
    totalCredit: 450,
    createdAt: "2026-11-01T09:00:00Z",
    lines: [
      {
        id: "jl_1",
        accountCode: "7030",
        accountName: "Property Management & Letting Fees",
        description: "Monthly AST Management charge (14 High St)",
        debit: 450,
        credit: 0,
        taxType: "INPUT2",
        propertyId: "prop_1",
      },
      {
        id: "jl_2",
        accountCode: "3050",
        accountName: "Accruals & Deferred Income",
        description: "Accrued month-end letting agent invoice",
        debit: 0,
        credit: 450,
        taxType: "NONE",
      },
    ],
  },
  {
    id: "jnl_2",
    entityId: "mercian_automation",
    docNumber: "MJ-2026-002",
    date: "2026-11-15",
    narration: "Monthly Amortisation & Cloud Architecture Hosting Reserve",
    status: "posted",
    totalDebit: 320,
    totalCredit: 320,
    createdAt: "2026-11-15T11:00:00Z",
    lines: [
      {
        id: "jl_3",
        accountCode: "7020",
        accountName: "Software & Cloud Architecture Subscriptions",
        description: "AWS / Supabase Dedicated Infrastructure Allocation",
        debit: 320,
        credit: 0,
        taxType: "INPUT2",
      },
      {
        id: "jl_4",
        accountCode: "3050",
        accountName: "Accruals & Deferred Income",
        description: "Cloud service accrual for November",
        debit: 0,
        credit: 320,
        taxType: "NONE",
      },
    ],
  },
];

interface ToastNotification {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

interface AccountingContextType {
  activeEntityId: EntityId;
  activeEntity: AccountingEntity;
  switchEntity: (id: EntityId) => void;
  accounts: NominalAccount[];
  invoices: SalesInvoice[];
  bills: SupplierBill[];
  bankAccounts: BankAccount[];
  bankFeed: BankFeedTransaction[];
  dlaEntries: DLAEntry[];
  properties: PropertyAsset[];
  journals: JournalEntry[];
  createInvoice: (invoice: Omit<SalesInvoice, "id">) => void;
  markInvoicePaid: (invoiceId: string) => void;
  createBill: (bill: Omit<SupplierBill, "id">) => void;
  markBillPaid: (billId: string) => void;
  reconcileFeedTransaction: (txId: string, matchedNominalCode: string) => void;
  createDLAEntry: (entry: Omit<DLAEntry, "id" | "runningBalance">) => void;
  createProperty: (property: Omit<PropertyAsset, "id">) => void;
  createBankTransaction: (tx: Omit<BankFeedTransaction, "id">) => void;
  postManualJournal: (journal: {
    docNumber?: string;
    date: string;
    narration: string;
    lines: Array<{
      accountCode: string;
      description: string;
      debit: number;
      credit: number;
      taxType?: UKTaxType;
    }>;
  }) => void;
  clearEntityData: (entityId: EntityId) => void;
  resetEntitySampleData: (entityId: EntityId) => void;
  toasts: ToastNotification[];
  showToast: (message: string, type?: "success" | "error" | "info") => void;
  dismissToast: (id: string) => void;
  isMobileMenuOpen: boolean;
  toggleMobileMenu: () => void;
  closeMobileMenu: () => void;
}

const AccountingContext = createContext<AccountingContextType | undefined>(undefined);

export function AccountingProvider({ children }: { children: React.ReactNode }) {
  const [activeEntityId, setActiveEntityId] = useState<EntityId>("legacy_wealth");
  const [invoices, setInvoices] = useState<SalesInvoice[]>(INITIAL_INVOICES);
  const [bills, setBills] = useState<SupplierBill[]>(INITIAL_BILLS);
  const [bankAccounts] = useState<BankAccount[]>(INITIAL_BANK_ACCOUNTS);
  const [bankFeed, setBankFeed] = useState<BankFeedTransaction[]>(INITIAL_BANK_FEED);
  const [dlaEntries, setDlaEntries] = useState<DLAEntry[]>(INITIAL_DLA_ENTRIES);
  const [properties, setProperties] = useState<PropertyAsset[]>(INITIAL_PROPERTIES);
  const [journals, setJournals] = useState<JournalEntry[]>(INITIAL_JOURNALS);
  const [accountAdjustments, setAccountAdjustments] = useState<Record<string, number>>({});
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const activeEntity = ENTITY_PROFILES[activeEntityId];
  const baseAccounts =
    activeEntityId === "legacy_wealth"
      ? LEGACY_WEALTH_ACCOUNTS
      : MERCIAN_AUTOMATION_ACCOUNTS;

  const accounts = useMemo(() => {
    return baseAccounts.map((acct) => {
      const adj = accountAdjustments[acct.code] || 0;
      return {
        ...acct,
        balance: acct.balance + adj,
      };
    });
  }, [baseAccounts, accountAdjustments]);

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Hydrate entity from localStorage if available
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("mwa_active_entity");
      if (saved === "legacy_wealth" || saved === "mercian_automation") {
        setActiveEntityId(saved as EntityId);
      }
    }
  }, []);

  const switchEntity = (id: EntityId) => {
    setActiveEntityId(id);
    if (typeof window !== "undefined") {
      localStorage.setItem("mwa_active_entity", id);
    }
    setIsMobileMenuOpen(false);
    showToast(
      `Switched client context to: ${ENTITY_PROFILES[id].name}`,
      "info"
    );
  };

  const createInvoice = (invData: Omit<SalesInvoice, "id">) => {
    const id = `inv_${Date.now()}`;
    const newInvoice: SalesInvoice = { ...invData, id };
    setInvoices((prev) => [newInvoice, ...prev]);
    showToast(`Invoice ${newInvoice.invoiceNumber} created and posted to Sales Ledger.`);
  };

  const markInvoicePaid = (invoiceId: string) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              status: "paid",
              amountPaid: inv.totalAmount,
              balanceDue: 0,
            }
          : inv
      )
    );
    showToast(`Invoice settled. Bank Current Account credited.`);
  };

  const createBill = (billData: Omit<SupplierBill, "id">) => {
    const id = `bill_${Date.now()}`;
    const newBill: SupplierBill = { ...billData, id };
    setBills((prev) => [newBill, ...prev]);
    showToast(`Supplier Bill ${newBill.billNumber} posted to Accounts Payable.`);
  };

  const markBillPaid = (billId: string) => {
    setBills((prev) =>
      prev.map((b) =>
        b.id === billId
          ? { ...b, status: "paid", amountPaid: b.totalAmount, balanceDue: 0 }
          : b
      )
    );
    showToast(`Supplier bill paid and cleared from Accounts Payable.`);
  };

  const reconcileFeedTransaction = (txId: string, matchedNominalCode: string) => {
    setBankFeed((prev) =>
      prev.map((tx) =>
        tx.id === txId
          ? {
              ...tx,
              status: "reconciled",
              matchedNominalCode,
            }
          : tx
      )
    );
    showToast(`Bank transaction matched to Nominal Code ${matchedNominalCode}.`);
  };

  const createDLAEntry = (entryData: Omit<DLAEntry, "id" | "runningBalance">) => {
    const id = `dla_${Date.now()}`;
    const entityDla = dlaEntries.filter((e) => e.entityId === entryData.entityId);
    const lastBalance = entityDla.length > 0 ? entityDla[entityDla.length - 1].runningBalance : 0;
    const delta =
      entryData.direction === "inflow_to_company"
        ? entryData.amount
        : -entryData.amount;
    const runningBalance = lastBalance + delta;

    const newEntry: DLAEntry = {
      ...entryData,
      id,
      runningBalance,
    };
    setDlaEntries((prev) => [...prev, newEntry]);
    showToast(`Director Loan Account journal posted. New balance: £${runningBalance.toLocaleString()}`);
  };

  const createProperty = (propData: Omit<PropertyAsset, "id">) => {
    const id = `prop_${Date.now()}`;
    const newProp: PropertyAsset = { ...propData, id };
    setProperties((prev) => [newProp, ...prev]);
    showToast(`New Property Asset registered at ${newProp.addressLine1}.`);
  };

  const createBankTransaction = (txData: Omit<BankFeedTransaction, "id">) => {
    const id = `tx_${Date.now()}`;
    const newTx: BankFeedTransaction = { ...txData, id };
    setBankFeed((prev) => [newTx, ...prev]);
    showToast(`Bank transaction recorded: £${Math.abs(newTx.amount).toLocaleString()}`);
  };

  const postManualJournal = (journalData: {
    docNumber?: string;
    date: string;
    narration: string;
    lines: Array<{
      accountCode: string;
      description: string;
      debit: number;
      credit: number;
      taxType?: UKTaxType;
    }>;
  }) => {
    const totalDebit = journalData.lines.reduce((s, l) => s + (Number(l.debit) || 0), 0);
    const totalCredit = journalData.lines.reduce((s, l) => s + (Number(l.credit) || 0), 0);
    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      showToast("Journal out of balance: Debits must equal Credits.", "error");
      return;
    }
    const id = `jnl_${Date.now()}`;
    const docNumber = journalData.docNumber || `MJ-${new Date().getFullYear()}-${String(journals.length + 1).padStart(3, "0")}`;
    const newJournal: JournalEntry = {
      id,
      entityId: activeEntityId,
      docNumber,
      date: journalData.date,
      narration: journalData.narration,
      status: "posted",
      totalDebit,
      totalCredit,
      createdAt: new Date().toISOString(),
      lines: journalData.lines.map((l, idx) => ({
        id: `jl_${Date.now()}_${idx}`,
        accountCode: l.accountCode,
        description: l.description,
        debit: Number(l.debit) || 0,
        credit: Number(l.credit) || 0,
        taxType: l.taxType || "NONE",
      })),
    };
    setJournals((prev) => [newJournal, ...prev]);
    setAccountAdjustments((prev) => {
      const next = { ...prev };
      for (const line of newJournal.lines) {
        const net = (line.debit || 0) - (line.credit || 0);
        next[line.accountCode] = (next[line.accountCode] || 0) + net;
      }
      return next;
    });
    showToast(`Manual Journal ${docNumber} posted to General Ledger.`);
  };

  const clearEntityData = (entityId: EntityId) => {
    setInvoices((prev) => prev.filter((i) => i.entityId !== entityId));
    setBills((prev) => prev.filter((b) => b.entityId !== entityId));
    setBankFeed((prev) => prev.filter((tx) => tx.entityId !== entityId));
    setDlaEntries((prev) => prev.filter((d) => d.entityId !== entityId));
    setProperties((prev) => prev.filter((p) => p.entityId !== entityId));
    setJournals((prev) => prev.filter((j) => j.entityId !== entityId));
    setAccountAdjustments({});
    showToast(`All records cleared for ${ENTITY_PROFILES[entityId].name}. Clean ledger ready.`);
  };

  const resetEntitySampleData = (entityId: EntityId) => {
    if (entityId === "legacy_wealth") {
      setInvoices((prev) => [...prev.filter((i) => i.entityId !== entityId), ...INITIAL_INVOICES.filter((i) => i.entityId === entityId)]);
      setBills((prev) => [...prev.filter((b) => b.entityId !== entityId), ...INITIAL_BILLS.filter((b) => b.entityId === entityId)]);
      setBankFeed((prev) => [...prev.filter((t) => t.entityId !== entityId), ...INITIAL_BANK_FEED.filter((t) => t.entityId === entityId)]);
      setDlaEntries((prev) => [...prev.filter((d) => d.entityId !== entityId), ...INITIAL_DLA_ENTRIES.filter((d) => d.entityId === entityId)]);
      setProperties((prev) => [...prev.filter((p) => p.entityId !== entityId), ...INITIAL_PROPERTIES]);
      setJournals((prev) => [...prev.filter((j) => j.entityId !== entityId), ...INITIAL_JOURNALS.filter((j) => j.entityId === entityId)]);
    } else {
      setInvoices((prev) => [...prev.filter((i) => i.entityId !== entityId), ...INITIAL_INVOICES.filter((i) => i.entityId === entityId)]);
      setBills((prev) => [...prev.filter((b) => b.entityId !== entityId), ...INITIAL_BILLS.filter((b) => b.entityId === entityId)]);
      setBankFeed((prev) => [...prev.filter((t) => t.entityId !== entityId), ...INITIAL_BANK_FEED.filter((t) => t.entityId === entityId)]);
      setDlaEntries((prev) => [...prev.filter((d) => d.entityId !== entityId), ...INITIAL_DLA_ENTRIES.filter((d) => d.entityId === entityId)]);
      setJournals((prev) => [...prev.filter((j) => j.entityId !== entityId), ...INITIAL_JOURNALS.filter((j) => j.entityId === entityId)]);
    }
    setAccountAdjustments({});
    showToast(`Standard statutory sample data restored for ${ENTITY_PROFILES[entityId].name}.`);
  };

  const toggleMobileMenu = () => setIsMobileMenuOpen((prev) => !prev);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <AccountingContext.Provider
      value={{
        activeEntityId,
        activeEntity,
        switchEntity,
        accounts,
        invoices,
        bills,
        bankAccounts,
        bankFeed,
        dlaEntries,
        properties,
        journals,
        createInvoice,
        markInvoicePaid,
        createBill,
        markBillPaid,
        reconcileFeedTransaction,
        createDLAEntry,
        createProperty,
        createBankTransaction,
        postManualJournal,
        clearEntityData,
        resetEntitySampleData,
        toasts,
        showToast,
        dismissToast,
        isMobileMenuOpen,
        toggleMobileMenu,
        closeMobileMenu,
      }}
    >
      {children}
    </AccountingContext.Provider>
  );
}

export function useAccounting() {
  const context = useContext(AccountingContext);
  if (!context) {
    throw new Error("useAccounting must be used within an AccountingProvider");
  }
  return context;
}
