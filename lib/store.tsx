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
  IngestionStatementRow,
  WfhSession,
  WfhUtilityConfig,
  MileageTrip,
} from "./types/accounting";
import {
  LEGACY_WEALTH_ACCOUNTS,
  MERCIAN_AUTOMATION_ACCOUNTS,
  isCreditNormal,
  getAccountByCode,
} from "./accounting/chartOfAccounts";
import { ENTITY_PROFILES } from "./accounting/entities";
import { AUTHORIZED_DIRECTORS, clearAuthCookie, generateSessionToken, setAuthCookie, verifySessionToken } from "./auth";
export { ENTITY_PROFILES };

// Initial Properties: 28 Longwood Avenue (verified from solicitor contract.pdf & TR1 BK390146; fully editable & deletable)
const INITIAL_PROPERTIES: PropertyAsset[] = [
  {
    id: "prop_28_longwood_ave",
    entityId: "legacy_wealth",
    addressLine1: "28 Longwood Avenue (Flat & Parking Space 15)",
    city: "Slough",
    postcode: "SL3 8GB",
    purchaseDate: "2026-07-01",
    purchasePrice: 210000,
    currentValuation: 210000,
    monthlyRent: 0,
    mortgageLender: "Birmingham Midshires",
    mortgageAccountRef: "Roll 60/30015390-3",
    mortgageType: "interest_only",
    mortgageInterestRate: 0,
    mortgageBalance: 0,
    monthlyMortgagePayment: 0,
    monthlyMortgageInterest: 0,
    tenantName: "Oakwood Estates Managed",
    tenancyStart: "2026-12-02",
    tenancyEnd: "2027-12-01",
    depositSchemeRef: "TITLE-BK390146",
    rentStatus: "current",
    capitalAdditionsTotal: 0,
    tenure: "Leasehold",
    leaseYearsRemaining: 102,
    titleNumber: "BK390146",
    lettingAgentName: "Oakwood Estates",
    lettingAgentFeePercent: 8,
    lettingAgentVatApplicable: true,
    groundRentAnnual: 325,
    serviceChargeAnnual: 1801.9,
    insuranceAnnual: 0,
    maintenanceReserveMonthly: 0,
    customExpenses: [],
    notes:
      "Freeholder: Abacus 4 Limited (Guernsey) | RTM: Longwood Avenue (RTM) Co Ltd (09254674) | Managing Agent: Neil Douglas Block Management (01296 429055, longwoodavenue@neildouglas.co.uk) | Service Charge £1,801.90/yr incl. Buildings Insurance (paid to 31 Dec 2026; next half-yearly demand due 1 Jan 2027; SC Bank 20-39-07 / 23895661) | Block Reserve Fund: £29,187 (30 Jun 2025, 16 units, redecorated 2025, no S20 works planned).",
  },
];

function reconcileEntities(raw: Record<EntityId, AccountingEntity>): Record<EntityId, AccountingEntity> {
  const merged: Record<EntityId, AccountingEntity> = { ...ENTITY_PROFILES, ...raw };
  if (merged.legacy_wealth) {
    const lw = { ...merged.legacy_wealth };
    if (!lw.companyNumber || lw.companyNumber === "15984210") {
      lw.companyNumber = ENTITY_PROFILES.legacy_wealth.companyNumber;
    }
    if (!lw.utrNumber) {
      lw.utrNumber = ENTITY_PROFILES.legacy_wealth.utrNumber;
    }
    if (!lw.registeredOffice || lw.registeredOffice.includes("14 Park Lane")) {
      lw.registeredOffice = ENTITY_PROFILES.legacy_wealth.registeredOffice;
    }
    merged.legacy_wealth = lw;
  }
  return merged;
}

function reconcileProperties(list: PropertyAsset[]): PropertyAsset[] {
  return list.map((p) => {
    if (p.id === "prop_28_longwood_ave") {
      return {
        ...p,
        tenure: p.tenure ?? "Leasehold",
        leaseYearsRemaining: p.leaseYearsRemaining ?? 102,
        titleNumber: p.titleNumber ?? "BK390146",
        mortgageAccountRef: p.mortgageAccountRef ?? "Roll 60/30015390-3",
        mortgageType: p.mortgageType ?? "interest_only",
        lettingAgentName: p.lettingAgentName ?? "Oakwood Estates",
        lettingAgentFeePercent: p.lettingAgentFeePercent ?? 8,
        lettingAgentVatApplicable: p.lettingAgentVatApplicable ?? true,
        groundRentAnnual: p.groundRentAnnual ?? 325,
        serviceChargeAnnual: p.serviceChargeAnnual || 1801.9,
        insuranceAnnual: p.insuranceAnnual ?? 0,
        maintenanceReserveMonthly: p.maintenanceReserveMonthly ?? 0,
        customExpenses: p.customExpenses ?? [],
        notes:
          p.notes ||
          "Freeholder: Abacus 4 Limited (Guernsey) | RTM: Longwood Avenue (RTM) Co Ltd (09254674) | Managing Agent: Neil Douglas Block Management (01296 429055, longwoodavenue@neildouglas.co.uk) | Service Charge £1,801.90/yr incl. Buildings Insurance (paid to 31 Dec 2026; next half-yearly demand due 1 Jan 2027; SC Bank 20-39-07 / 23895661) | Block Reserve Fund: £29,187 (30 Jun 2025, 16 units, redecorated 2025, no S20 works planned).",
      };
    }
    return {
      ...p,
      tenure: p.tenure ?? "Freehold",
      customExpenses: p.customExpenses ?? [],
    };
  });
}

// Initial Bank Accounts: Start clean with zero fake placeholder accounts.
// Real UK bank accounts appear via Live Starling Sync or "Add UK Bank".
const INITIAL_BANK_ACCOUNTS: BankAccount[] = [];

function classifyStarlingTransaction(
  description: string,
  type: "credit" | "debit"
): { code: string; confidence: number } {
  const d = description.toLowerCase();

  // Owner / Director transfers & ATM cash drawings -> 3200 (DLA / Capital — non-taxable!)
  if (
    /owed\s*money|gurtej|director|capital\s*inject|owner\s*transfer|personal\s*transfer|cash\s*machine|\batm\b|cash\s*withdrawal|drawings/.test(
      d
    )
  ) {
    return { code: "3200", confidence: 0.96 };
  }

  if (type === "credit") {
    if (/starling\s*bank|interest|cashback|round[\s-]*up|swpe/.test(d)) {
      return { code: "5020", confidence: 0.95 };
    }
    return { code: "5000", confidence: 0.92 };
  }

  // Allowable UK Business Expense categories
  if (/wix|vercel|aws|amazon\s*web|cloudflare|github|openai|anthropic|google\s*cloud|digitalocean|heroku|netlify|domain|hosting|godaddy|namecheap/.test(d)) {
    return { code: "7020", confidence: 0.96 };
  }
  if (/shell|bp\b|esso|texaco|jet\b|petrol|fuel|datchet\s*green|service\s*station|services|uber|trainline|\btfl\b|parking|national\s*rail/.test(d)) {
    return { code: "7050", confidence: 0.94 };
  }
  if (/sainsbury|tesco|asda|morrisons|waitrose|lidl|aldi|co-op|costa|starbucks|pret|amazon|post\s*office|whsmith|argos/.test(d)) {
    return { code: "7060", confidence: 0.9 };
  }
  if (/sabha|gurdwara|charity|donation|justgiving|cancer\s*research|red\s*cross|oxfam|unicef/.test(d)) {
    return { code: "7070", confidence: 0.95 };
  }
  if (/hmrc|companies\s*house|accountant|solicitor|legal|insurance/.test(d)) {
    return { code: "7040", confidence: 0.94 };
  }
  if (/adobe|figma|linear|notion|slack|zoom|microsoft|apple|canva|chatgpt|claude/.test(d)) {
    return { code: "7030", confidence: 0.93 };
  }

  return { code: "7030", confidence: 0.78 };
}

const INITIAL_INVOICES: SalesInvoice[] = [];
const INITIAL_BILLS: SupplierBill[] = [];
const INITIAL_BANK_FEED: BankFeedTransaction[] = [];
const INITIAL_DLA_ENTRIES: DLAEntry[] = [];
const INITIAL_JOURNALS: JournalEntry[] = [];

// Pre-populated WFH monthly log for Mercian Wealth Automation (active since March 2026, 12 hrs/day every day = top 101+h GOV.UK tier £26/mo)
// Every entry can be deleted or edited in /allowances.
const INITIAL_WFH_SESSIONS: WfhSession[] = [
  { id: "wfh_mwa_2026_12", entityId: "mercian_automation", date: "2026-12-02", startTime: "08:00", endTime: "20:00", hours: 24, note: "Dec 2026 MTD — Client build & engineering (12 hrs/day)" },
  { id: "wfh_mwa_2026_11", entityId: "mercian_automation", date: "2026-11-30", startTime: "08:00", endTime: "20:00", hours: 360, note: "Nov 2026 (30 days × 12 hrs/day) — Client software & automation build" },
  { id: "wfh_mwa_2026_10", entityId: "mercian_automation", date: "2026-10-31", startTime: "08:00", endTime: "20:00", hours: 372, note: "Oct 2026 (31 days × 12 hrs/day) — Client software & automation build" },
  { id: "wfh_mwa_2026_09", entityId: "mercian_automation", date: "2026-09-30", startTime: "08:00", endTime: "20:00", hours: 360, note: "Sep 2026 (30 days × 12 hrs/day) — Client software & automation build" },
  { id: "wfh_mwa_2026_08", entityId: "mercian_automation", date: "2026-08-31", startTime: "08:00", endTime: "20:00", hours: 372, note: "Aug 2026 (31 days × 12 hrs/day) — Client software & automation build" },
  { id: "wfh_mwa_2026_07", entityId: "mercian_automation", date: "2026-07-31", startTime: "08:00", endTime: "20:00", hours: 372, note: "Jul 2026 (31 days × 12 hrs/day) — Client software & automation build" },
  { id: "wfh_mwa_2026_06", entityId: "mercian_automation", date: "2026-06-30", startTime: "08:00", endTime: "20:00", hours: 360, note: "Jun 2026 (30 days × 12 hrs/day) — Client software & automation build" },
  { id: "wfh_mwa_2026_05", entityId: "mercian_automation", date: "2026-05-31", startTime: "08:00", endTime: "20:00", hours: 372, note: "May 2026 (31 days × 12 hrs/day) — Client software & automation build" },
  { id: "wfh_mwa_2026_04", entityId: "mercian_automation", date: "2026-04-30", startTime: "08:00", endTime: "20:00", hours: 360, note: "Apr 2026 (30 days × 12 hrs/day) — Client software & automation build" },
  { id: "wfh_mwa_2026_03", entityId: "mercian_automation", date: "2026-03-31", startTime: "08:00", endTime: "20:00", hours: 372, note: "Mar 2026 (31 days × 12 hrs/day) — Trading start & client build" },
];

export interface AuthUser {
  email: string;
  name: string;
  entityId: EntityId;
}

export interface StarlingSyncedAccount {
  accountUid: string;
  name: string;
  sortCode: string;
  accountNumber: string;
  clearedBalance: number;
  effectiveBalance: number;
  transactions: Array<{
    feedItemUid: string;
    date: string;
    description: string;
    amount: number;
    type: "credit" | "debit";
  }>;
}

interface ToastNotification {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

interface AccountingContextType {
  entities: Record<EntityId, AccountingEntity>;
  visibleEntities: Record<EntityId, AccountingEntity>;
  isMasterAdmin: boolean;
  activeEntityId: EntityId;
  activeEntity: AccountingEntity;
  switchEntity: (id: EntityId) => void;
  createEntity: (entity: Omit<AccountingEntity, "id">) => EntityId;
  updateEntity: (id: EntityId, updates: Partial<AccountingEntity>) => void;
  deleteEntity: (id: EntityId) => void;
  isAuthenticated: boolean;
  currentUser: AuthUser | null;
  isAuthLoaded: boolean;
  loginUser: (email: string, entityId: EntityId, name: string) => void;
  logoutUser: () => void;
  accounts: NominalAccount[];
  invoices: SalesInvoice[];
  bills: SupplierBill[];
  bankAccounts: BankAccount[];
  addBankAccount: (account: Omit<BankAccount, "id">) => void;
  updateBankAccount: (id: string, updates: Partial<BankAccount>) => void;
  deleteBankAccount: (id: string) => void;
  syncStarlingAccounts: (
    accounts: StarlingSyncedAccount[],
    options?: { silent?: boolean }
  ) => {
    accountsAdded: number;
    accountsUpdated: number;
    transactionsAdded: number;
  };
  commitIngestionBatch: (rows: IngestionStatementRow[]) => {
    committedCount: number;
    totalInflow: number;
    totalOutflow: number;
  };
  bankFeed: BankFeedTransaction[];
  dlaEntries: DLAEntry[];
  properties: PropertyAsset[];
  journals: JournalEntry[];
  createInvoice: (invoice: Omit<SalesInvoice, "id">, options?: { updateBankBalance?: boolean }) => void;
  updateInvoice: (invoiceId: string, updates: Partial<Omit<SalesInvoice, "id" | "entityId">>) => void;
  markInvoicePaid: (invoiceId: string) => void;
  deleteInvoice: (invoiceId: string) => void;
  attachPdfToInvoice: (invoiceId: string, fileName: string, dataUrl?: string) => void;
  createBill: (bill: Omit<SupplierBill, "id">, options?: { updateBankBalance?: boolean }) => void;
  updateBill: (billId: string, updates: Partial<Omit<SupplierBill, "id" | "entityId">>) => void;
  markBillPaid: (billId: string) => void;
  deleteBill: (billId: string) => void;
  attachPdfToBill: (billId: string, fileName: string, dataUrl?: string) => void;
  wfhSessions: WfhSession[];
  addWfhSession: (session: Omit<WfhSession, "id">) => void;
  deleteWfhSession: (sessionId: string) => void;
  wfhUtilitiesByEntity: Record<EntityId, WfhUtilityConfig>;
  updateWfhUtilities: (entityId: EntityId, updates: Partial<WfhUtilityConfig>) => void;
  mileageTrips: MileageTrip[];
  addMileageTrip: (trip: Omit<MileageTrip, "id" | "ratePence" | "claimAmount">) => void;
  deleteMileageTrip: (tripId: string) => void;
  reconcileFeedTransaction: (txId: string, matchedNominalCode: string) => void;
  updateBankTransaction: (txId: string, updates: Partial<Omit<BankFeedTransaction, "id" | "entityId">>) => void;
  deleteBankTransaction: (txId: string) => void;
  createDLAEntry: (entry: Omit<DLAEntry, "id" | "runningBalance">) => void;
  updateDLAEntry: (entryId: string, updates: Partial<Omit<DLAEntry, "id" | "entityId" | "runningBalance">>) => void;
  deleteDLAEntry: (entryId: string) => void;
  createProperty: (property: Omit<PropertyAsset, "id">) => void;
  updateProperty: (propertyId: string, updates: Partial<Omit<PropertyAsset, "id" | "entityId">>) => void;
  deleteProperty: (propertyId: string) => void;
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
  deleteJournal: (journalId: string) => void;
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
  const [entities, setEntities] = useState<Record<EntityId, AccountingEntity>>(ENTITY_PROFILES);
  const [activeEntityId, setActiveEntityId] = useState<EntityId>("legacy_wealth");
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [isAuthLoaded, setIsAuthLoaded] = useState(false);
  const [invoices, setInvoices] = useState<SalesInvoice[]>(INITIAL_INVOICES);
  const [bills, setBills] = useState<SupplierBill[]>(INITIAL_BILLS);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>(INITIAL_BANK_ACCOUNTS);
  const [bankFeed, setBankFeed] = useState<BankFeedTransaction[]>(INITIAL_BANK_FEED);
  const [dlaEntries, setDlaEntries] = useState<DLAEntry[]>(INITIAL_DLA_ENTRIES);
  const [properties, setProperties] = useState<PropertyAsset[]>(INITIAL_PROPERTIES);
  const [journals, setJournals] = useState<JournalEntry[]>(INITIAL_JOURNALS);
  const [wfhSessions, setWfhSessions] = useState<WfhSession[]>(INITIAL_WFH_SESSIONS);
  const [wfhUtilitiesByEntity, setWfhUtilitiesByEntity] = useState<Record<EntityId, WfhUtilityConfig>>({});
  const [mileageTrips, setMileageTrips] = useState<MileageTrip[]>([]);
  const [accountAdjustments, setAccountAdjustments] = useState<Record<string, number>>({});
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const activeEntity =
    entities[activeEntityId] ||
    Object.values(entities)[0] ||
    ENTITY_PROFILES.mercian_automation;

  const isMasterAdmin = Boolean(
    currentUser?.email && AUTHORIZED_DIRECTORS[currentUser.email.toLowerCase()]?.isMasterAdmin
  );

  // Strict client portal isolation: only Master Admin can view/switch across multiple client entities.
  const visibleEntities: Record<EntityId, AccountingEntity> = useMemo(() => {
    if (isMasterAdmin) return entities;
    return { [activeEntity.id]: activeEntity };
  }, [isMasterAdmin, entities, activeEntity]);
  const baseAccounts =
    activeEntity.entityType === "spv_property"
      ? LEGACY_WEALTH_ACCOUNTS
      : MERCIAN_AUTOMATION_ACCOUNTS;

  // Compute live, mathematically balanced nominal account balances per entity directly from Invoices, Bills, Reconciled Bank Feed, and Manual Journals
  const accounts = useMemo(() => {
    const deltas: Record<string, number> = {};
    const validCodes = new Set(baseAccounts.map((a) => a.code));
    const vatAccountCode = validCodes.has("3100") && activeEntity.vatRegistered ? "3100" : "3000";

    const postLine = (code: string, debit: number, credit: number) => {
      const acct = baseAccounts.find((a) => a.code === code);
      if (!acct) return;
      const creditNormal = isCreditNormal(acct.classification);
      const net = creditNormal ? credit - debit : debit - credit;
      deltas[code] = Number(((deltas[code] || 0) + net).toFixed(2));
    };

    // 1. Sales Invoices for active entity (skip inv_starling_* mirrors because their bankFeed item already posts revenue)
    invoices
      .filter(
        (inv) =>
          inv.entityId === activeEntityId &&
          inv.status !== "voided" &&
          !inv.id.startsWith("inv_starling_")
      )
      .forEach((inv) => {
        const isPaid = inv.status === "paid";
        const drCode = isPaid ? "2000" : "2100"; // 2000 = Bank Current Account, 2100 = Trade Debtors
        postLine(drCode, inv.totalAmount, 0);
        postLine("5000", 0, inv.subtotal); // 5000 = Revenue / Turnover (both entities)
        if (inv.totalTax > 0) {
          postLine(vatAccountCode, 0, inv.totalTax);
        }
      });

    // 2. Supplier Bills for active entity (skip bill_starling_* mirrors because their bankFeed item already posts expenses)
    bills
      .filter((b) => b.entityId === activeEntityId && !b.id.startsWith("bill_starling_"))
      .forEach((b) => {
        const isPaid = b.status === "paid";
        const crCode = isPaid ? "2000" : "3000"; // 2000 = Bank Current Account, 3000 = Trade Creditors
        const rawExpCode = b.lines[0]?.accountCode || "7020";
        const expCode = validCodes.has(rawExpCode) ? rawExpCode : "7020";
        postLine(expCode, b.subtotal, 0);
        if (b.totalTax > 0) {
          postLine(vatAccountCode, b.totalTax, 0);
        }
        postLine(crCode, 0, b.totalAmount);
      });

    // 3. Reconciled Bank Feed Transactions for active entity
    bankFeed
      .filter((tx) => tx.entityId === activeEntityId && tx.status === "reconciled")
      .forEach((tx) => {
        const absAmt = Math.abs(tx.amount);
        const isCredit = tx.type === "credit" || tx.amount > 0;
        let code = tx.matchedNominalCode || (isCredit ? "5000" : "7020");
        if (isCredit && code === "4000") code = "5000"; // map legacy 4000 revenue code to 5000 Turnover
        if (!validCodes.has(code)) code = isCredit ? "5000" : "7020";
        if (isCredit) {
          postLine("2000", absAmt, 0);
          postLine(code, 0, absAmt);
        } else {
          postLine(code, absAmt, 0);
          postLine("2000", 0, absAmt);
        }
      });

    // 4. Manual Journals for active entity (exclude auto-derived invoice/bill/ingestion journals to avoid double counting)
    journals
      .filter(
        (j) =>
          j.entityId === activeEntityId &&
          !j.id.startsWith("jnl_inv_") &&
          !j.id.startsWith("jnl_bill_") &&
          !j.id.startsWith("jnl_ing_") &&
          !j.id.startsWith("jnl_batch_")
      )
      .forEach((j) => {
        j.lines.forEach((line) => {
          postLine(line.accountCode, line.debit || 0, line.credit || 0);
        });
      });

    return baseAccounts.map((acct) => ({
      ...acct,
      balance: Number((acct.balance + (deltas[acct.code] || 0)).toFixed(2)),
    }));
  }, [baseAccounts, activeEntityId, invoices, bills, bankFeed, journals]);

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

  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Hydrate auth session and entity from localStorage or verified cookie
  useEffect(() => {
    if (typeof window !== "undefined") {
      // Hydrate custom / edited entities first so saved activeEntityId resolves cleanly
      let hydratedEntities: Record<EntityId, AccountingEntity> = { ...ENTITY_PROFILES };
      try {
        const savedEntities = localStorage.getItem("mwa_entities_v1");
        if (savedEntities) {
          const parsedEntities = JSON.parse(savedEntities);
          if (parsedEntities && typeof parsedEntities === "object") {
            hydratedEntities = reconcileEntities(parsedEntities);
            setEntities(hydratedEntities);
          }
        }
      } catch {}

      let hydrated = false;
      const storedAuth = localStorage.getItem("mw_auth_user");
      if (storedAuth) {
        try {
          const parsed = JSON.parse(storedAuth);
          const normalizedEmail = (parsed?.email || "").toLowerCase().trim();
          const authorized = AUTHORIZED_DIRECTORS[normalizedEmail];

          // Verify authorized director email — strictly lock client accounts to their own entityId (only Master Admin can switch)
          if (authorized) {
            const validEntity: EntityId =
              authorized.isMasterAdmin && parsed?.entityId && hydratedEntities[parsed.entityId]
                ? parsed.entityId
                : authorized.entityId;
            setCurrentUser({
              email: normalizedEmail,
              name: authorized.name,
              entityId: validEntity,
            });
            setActiveEntityId(validEntity);
            // Keep cookie synced with valid director session
            setAuthCookie(generateSessionToken(normalizedEmail, validEntity));
            hydrated = true;
          } else {
            localStorage.removeItem("mw_auth_user");
            clearAuthCookie();
            setCurrentUser(null);
          }
        } catch (e) {
          localStorage.removeItem("mw_auth_user");
          clearAuthCookie();
          setCurrentUser(null);
        }
      }

      // If localStorage was empty but a valid mw_session cookie exists, hydrate from cookie
      if (!hydrated && typeof document !== "undefined") {
        const match = document.cookie.match(/(?:^|;\s*)mw_session=([^;]+)/);
        if (match?.[1]) {
          const verification = verifySessionToken(match[1]);
          if (verification.isValid && verification.email && verification.entityId && verification.name) {
            const cookieUser: AuthUser = {
              email: verification.email,
              name: verification.name,
              entityId: verification.entityId,
            };
            setCurrentUser(cookieUser);
            setActiveEntityId(verification.entityId);
            localStorage.setItem("mw_auth_user", JSON.stringify(cookieUser));
          }
        }
      }

      setIsAuthLoaded(true);

      const savedEntity = localStorage.getItem("mwa_active_entity");
      const currentAuth = (() => {
        try {
          const p = JSON.parse(localStorage.getItem("mw_auth_user") || "null");
          return p?.email ? AUTHORIZED_DIRECTORS[String(p.email).toLowerCase().trim()] : null;
        } catch {
          return null;
        }
      })();
      if (savedEntity && hydratedEntities[savedEntity] && (!currentAuth || currentAuth.isMasterAdmin || savedEntity === currentAuth.entityId)) {
        setActiveEntityId(savedEntity as EntityId);
      }

      try {
        const savedInvoices = localStorage.getItem("mwa_invoices_v1");
        if (savedInvoices) setInvoices(JSON.parse(savedInvoices));

        const savedBills = localStorage.getItem("mwa_bills_v1");
        if (savedBills) setBills(JSON.parse(savedBills));

        const savedBanks = localStorage.getItem("mwa_bankaccounts_v2");
        if (savedBanks) setBankAccounts(JSON.parse(savedBanks));

        const savedFeed = localStorage.getItem("mwa_bankfeed_v1");
        if (savedFeed) setBankFeed(JSON.parse(savedFeed));

        const savedDla = localStorage.getItem("mwa_dla_v1");
        if (savedDla) setDlaEntries(JSON.parse(savedDla));

        const savedProps = localStorage.getItem("mwa_properties_v1");
        if (savedProps) {
          const parsedProps = JSON.parse(savedProps);
          if (Array.isArray(parsedProps) && parsedProps.length > 0) {
            setProperties(reconcileProperties(parsedProps));
          }
        }

        const savedJournals = localStorage.getItem("mwa_journals_v1");
        if (savedJournals) setJournals(JSON.parse(savedJournals));

        const savedAdjustments = localStorage.getItem("mwa_adjustments_v1");
        if (savedAdjustments) setAccountAdjustments(JSON.parse(savedAdjustments));

        const savedWfh = localStorage.getItem("mwa_wfh_sessions_v1");
        if (savedWfh) setWfhSessions(JSON.parse(savedWfh));

        const savedWfhUtil = localStorage.getItem("mwa_wfh_utilities_v1");
        if (savedWfhUtil) setWfhUtilitiesByEntity(JSON.parse(savedWfhUtil));

        const savedMileage = localStorage.getItem("mwa_mileage_trips_v1");
        if (savedMileage) setMileageTrips(JSON.parse(savedMileage));
      } catch (err) {
        console.warn("Storage hydration error:", err);
      } finally {
        setIsDataLoaded(true);
      }
    }
  }, []);

  // Save changes to localStorage once hydrated
  useEffect(() => {
    if (!isDataLoaded || typeof window === "undefined") return;
    try {
      localStorage.setItem("mwa_invoices_v1", JSON.stringify(invoices));
    } catch {
      // Storage quota exceeded (large PDFs): keep every record but drop embedded PDF copies
      try {
        localStorage.setItem(
          "mwa_invoices_v1",
          JSON.stringify(invoices.map((i) => ({ ...i, uploadedPdfDataUrl: undefined })))
        );
        showToast("Browser storage full: invoice saved, but the PDF copy is only kept for this session.", "info");
      } catch {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invoices, isDataLoaded]);

  useEffect(() => {
    if (!isDataLoaded || typeof window === "undefined") return;
    try {
      localStorage.setItem("mwa_bills_v1", JSON.stringify(bills));
    } catch {
      try {
        localStorage.setItem(
          "mwa_bills_v1",
          JSON.stringify(bills.map((b) => ({ ...b, receiptDataUrl: undefined })))
        );
        showToast("Browser storage full: bill saved, but the PDF copy is only kept for this session.", "info");
      } catch {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bills, isDataLoaded]);

  useEffect(() => {
    if (!isDataLoaded || typeof window === "undefined") return;
    try {
      localStorage.setItem("mwa_bankfeed_v1", JSON.stringify(bankFeed));
    } catch {}
  }, [bankFeed, isDataLoaded]);

  useEffect(() => {
    if (!isDataLoaded || typeof window === "undefined") return;
    try {
      localStorage.setItem("mwa_dla_v1", JSON.stringify(dlaEntries));
    } catch {}
  }, [dlaEntries, isDataLoaded]);

  useEffect(() => {
    if (!isDataLoaded || typeof window === "undefined") return;
    try {
      localStorage.setItem("mwa_properties_v1", JSON.stringify(properties));
    } catch {}
  }, [properties, isDataLoaded]);

  useEffect(() => {
    if (!isDataLoaded || typeof window === "undefined") return;
    try {
      localStorage.setItem("mwa_journals_v1", JSON.stringify(journals));
    } catch {}
  }, [journals, isDataLoaded]);

  useEffect(() => {
    if (!isDataLoaded || typeof window === "undefined") return;
    try {
      localStorage.setItem("mwa_bankaccounts_v2", JSON.stringify(bankAccounts));
    } catch {}
  }, [bankAccounts, isDataLoaded]);

  useEffect(() => {
    if (!isDataLoaded || typeof window === "undefined") return;
    try {
      localStorage.setItem("mwa_adjustments_v1", JSON.stringify(accountAdjustments));
    } catch {}
  }, [accountAdjustments, isDataLoaded]);

  useEffect(() => {
    if (!isDataLoaded || typeof window === "undefined") return;
    try {
      localStorage.setItem("mwa_entities_v1", JSON.stringify(entities));
    } catch {}
  }, [entities, isDataLoaded]);

  useEffect(() => {
    if (!isDataLoaded || typeof window === "undefined") return;
    try {
      localStorage.setItem("mwa_wfh_sessions_v1", JSON.stringify(wfhSessions));
    } catch {}
  }, [wfhSessions, isDataLoaded]);

  useEffect(() => {
    if (!isDataLoaded || typeof window === "undefined") return;
    try {
      localStorage.setItem("mwa_wfh_utilities_v1", JSON.stringify(wfhUtilitiesByEntity));
    } catch {}
  }, [wfhUtilitiesByEntity, isDataLoaded]);

  useEffect(() => {
    if (!isDataLoaded || typeof window === "undefined") return;
    try {
      localStorage.setItem("mwa_mileage_trips_v1", JSON.stringify(mileageTrips));
    } catch {}
  }, [mileageTrips, isDataLoaded]);

  // Automatic Cross-Device Sync:
  // 1) Pull shared Postgres cloud state if DATABASE_URL is reachable
  // 2) Auto-sync live Starling balance & categorised transactions on any device (desktop or mobile)
  const [hasAutoSyncedCloud, setHasAutoSyncedCloud] = useState(false);
  const [hasAutoSyncedStarling, setHasAutoSyncedStarling] = useState(false);

  useEffect(() => {
    if (!isDataLoaded || !currentUser || hasAutoSyncedCloud || typeof window === "undefined") return;
    setHasAutoSyncedCloud(true);
    fetch("/api/state", { method: "GET", credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (!res?.cloudAvailable || !res?.payload) return;
        const p = res.payload;
        if (p.entities && typeof p.entities === "object") setEntities(reconcileEntities(p.entities));
        if (Array.isArray(p.invoices)) setInvoices(p.invoices);
        if (Array.isArray(p.bills)) setBills(p.bills);
        if (Array.isArray(p.bankAccounts)) setBankAccounts(p.bankAccounts);
        if (Array.isArray(p.bankFeed)) setBankFeed(p.bankFeed);
        if (Array.isArray(p.dlaEntries)) setDlaEntries(p.dlaEntries);
        if (Array.isArray(p.properties) && p.properties.length > 0) setProperties(reconcileProperties(p.properties));
        if (Array.isArray(p.journals)) setJournals(p.journals);
        if (Array.isArray(p.wfhSessions)) setWfhSessions(p.wfhSessions);
        if (p.wfhUtilitiesByEntity && typeof p.wfhUtilitiesByEntity === "object") {
          setWfhUtilitiesByEntity(p.wfhUtilitiesByEntity);
        }
        if (Array.isArray(p.mileageTrips)) setMileageTrips(p.mileageTrips);
      })
      .catch(() => {});
  }, [isDataLoaded, currentUser, hasAutoSyncedCloud]);

  // Debounced cloud save whenever ledger state changes (silently no-ops if DB is offline)
  useEffect(() => {
    if (!isDataLoaded || !currentUser || !hasAutoSyncedCloud || typeof window === "undefined") return;
    const timer = setTimeout(() => {
      const compactInvoices = invoices.map((i) => ({ ...i, uploadedPdfDataUrl: undefined }));
      const compactBills = bills.map((b) => ({ ...b, receiptDataUrl: undefined }));
      fetch("/api/state", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entities,
          invoices: compactInvoices,
          bills: compactBills,
          bankAccounts,
          bankFeed,
          dlaEntries,
          properties,
          journals,
          wfhSessions,
          wfhUtilitiesByEntity,
          mileageTrips,
        }),
      }).catch(() => {});
    }, 1500);
    return () => clearTimeout(timer);
  }, [entities, invoices, bills, bankAccounts, bankFeed, dlaEntries, properties, journals, wfhSessions, wfhUtilitiesByEntity, mileageTrips, isDataLoaded, currentUser, hasAutoSyncedCloud]);

  // Auto-sync live Starling Bank balance & transactions on mobile & desktop when server token is configured
  useEffect(() => {
    if (!isDataLoaded || !currentUser || hasAutoSyncedStarling || typeof window === "undefined") return;
    if (activeEntityId !== "mercian_automation") return;
    setHasAutoSyncedStarling(true);
    fetch("/api/banking/starling", { method: "GET", credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : null))
      .then((status) => {
        if (!status?.serverTokenConfigured) return null;
        return fetch("/api/banking/starling", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ daysBack: 90 }),
        });
      })
      .then((r) => (r && r.ok ? r.json() : null))
      .then((data) => {
        if (data?.ok && Array.isArray(data.accounts) && data.accounts.length > 0) {
          syncStarlingAccounts(data.accounts, { silent: true });
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDataLoaded, currentUser, activeEntityId, hasAutoSyncedStarling]);

  const loginUser = (email: string, entityId: EntityId, name: string) => {
    const user: AuthUser = { email, entityId, name };
    setCurrentUser(user);
    setActiveEntityId(entityId);
    if (typeof window !== "undefined") {
      localStorage.setItem("mw_auth_user", JSON.stringify(user));
      localStorage.setItem("mwa_active_entity", entityId);
    }
  };

  const logoutUser = () => {
    setCurrentUser(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem("mw_auth_user");
      clearAuthCookie();
      fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    }
    showToast("Signed out of secure session.", "info");
    if (typeof window !== "undefined") {
      window.location.assign("/");
    }
  };

  const switchEntity = (id: EntityId) => {
    if (!entities[id]) return;
    if (!isMasterAdmin && currentUser && id !== currentUser.entityId) {
      showToast("Client accounts are strictly isolated to their own portal.", "error");
      return;
    }
    setActiveEntityId(id);
    if (typeof window !== "undefined") {
      localStorage.setItem("mwa_active_entity", id);
      if (currentUser) {
        const updated = { ...currentUser, entityId: id };
        setCurrentUser(updated);
        localStorage.setItem("mw_auth_user", JSON.stringify(updated));
        setAuthCookie(generateSessionToken(currentUser.email, id));
      }
    }
    setIsMobileMenuOpen(false);
    showToast(
      `Switched client context to: ${entities[id].name}`,
      "info"
    );
  };

  const createEntity = (data: Omit<AccountingEntity, "id">): EntityId => {
    const slug = data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "")
      .slice(0, 24);
    const id: EntityId = `ent_${slug || "client"}_${Date.now().toString(36).slice(-5)}`;
    const newEntity: AccountingEntity = { ...data, id };
    setEntities((prev) => ({ ...prev, [id]: newEntity }));
    setActiveEntityId(id);
    if (typeof window !== "undefined") {
      localStorage.setItem("mwa_active_entity", id);
      if (currentUser) {
        const updated = { ...currentUser, entityId: id };
        setCurrentUser(updated);
        localStorage.setItem("mw_auth_user", JSON.stringify(updated));
        setAuthCookie(generateSessionToken(currentUser.email, id));
      }
    }
    setIsMobileMenuOpen(false);
    showToast(`Created new client dashboard: ${newEntity.name}`);
    return id;
  };

  const updateEntity = (id: EntityId, updates: Partial<AccountingEntity>) => {
    setEntities((prev) => {
      if (!prev[id]) return prev;
      return { ...prev, [id]: { ...prev[id], ...updates, id } };
    });
    showToast("Dashboard details updated.");
  };

  const deleteEntity = (id: EntityId) => {
    const remainingKeys = Object.keys(entities).filter((k) => k !== id);
    if (remainingKeys.length === 0) {
      showToast("You must keep at least one active dashboard.", "error");
      return;
    }
    const targetName = entities[id]?.name || id;
    setEntities((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    // Clean up all records belonging to the deleted dashboard
    setInvoices((prev) => prev.filter((i) => i.entityId !== id));
    setBills((prev) => prev.filter((b) => b.entityId !== id));
    setBankAccounts((prev) => prev.filter((b) => b.entityId !== id));
    setBankFeed((prev) => prev.filter((tx) => tx.entityId !== id));
    setDlaEntries((prev) => prev.filter((d) => d.entityId !== id));
    setProperties((prev) => prev.filter((p) => p.entityId !== id));
    setJournals((prev) => prev.filter((j) => j.entityId !== id));

    if (activeEntityId === id) {
      const fallbackId = remainingKeys[0];
      setActiveEntityId(fallbackId);
      if (typeof window !== "undefined") {
        localStorage.setItem("mwa_active_entity", fallbackId);
        if (currentUser) {
          const updated = { ...currentUser, entityId: fallbackId };
          setCurrentUser(updated);
          localStorage.setItem("mw_auth_user", JSON.stringify(updated));
          setAuthCookie(generateSessionToken(currentUser.email, fallbackId));
        }
      }
    }
    showToast(`Deleted dashboard "${targetName}" and all its records.`, "info");
  };

  const applyJournalLinesToAdjustments = (
    entityId: EntityId,
    lines: Array<{ accountCode: string; debit: number; credit: number }>
  ) => {
    setAccountAdjustments((prev) => {
      const next = { ...prev };
      for (const line of lines) {
        const acct = getAccountByCode(line.accountCode, entityId);
        const creditNormal = acct ? isCreditNormal(acct.classification) : false;
        const net = creditNormal
          ? (line.credit || 0) - (line.debit || 0)
          : (line.debit || 0) - (line.credit || 0);
        next[line.accountCode] = Number(((next[line.accountCode] || 0) + net).toFixed(2));
      }
      return next;
    });
  };

  const createInvoice = (
    invData: Omit<SalesInvoice, "id">,
    options?: { updateBankBalance?: boolean }
  ) => {
    const id = `inv_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    const isPaid = invData.status === "paid";
    const newInvoice: SalesInvoice = {
      ...invData,
      id,
      amountPaid: isPaid ? invData.totalAmount : invData.amountPaid,
      balanceDue: isPaid ? 0 : invData.balanceDue,
    };
    setInvoices((prev) =>
      [newInvoice, ...prev].sort((a, b) => b.issueDate.localeCompare(a.issueDate))
    );

    // Post synchronous Double-Entry Journal using exact Chart of Accounts codes:
    // - 2000 = Business Current Account (Bank), 2100 = Trade Debtors (AR), 5000 = Turnover/Revenue, 3100 = HMRC VAT
    const revCode = "5000";
    const debitCode = isPaid ? "2000" : "2100";
    const vatCode = invData.entityId === "mercian_automation" ? "3100" : "3000";
    const journalLines: JournalEntry["lines"] = [
      {
        id: `jl_dr_${Date.now()}`,
        accountCode: debitCode,
        description: `${isPaid ? "Settled Sales Invoice" : "Sales Invoice"} ${newInvoice.invoiceNumber} — ${newInvoice.customerName}`,
        debit: Number(newInvoice.totalAmount.toFixed(2)),
        credit: 0,
        taxType: "NONE",
      },
      {
        id: `jl_rev_${Date.now()}`,
        accountCode: revCode,
        description: newInvoice.lines[0]?.description || `Sales Revenue — ${newInvoice.customerName}`,
        debit: 0,
        credit: Number(newInvoice.subtotal.toFixed(2)),
        taxType: newInvoice.totalTax > 0 ? "OUTPUT2" : "NONE",
      },
    ];
    if (newInvoice.totalTax > 0) {
      journalLines.push({
        id: `jl_vat_${Date.now()}`,
        accountCode: vatCode,
        description: `Output VAT 20% — ${newInvoice.invoiceNumber}`,
        debit: 0,
        credit: Number(newInvoice.totalTax.toFixed(2)),
        taxType: "OUTPUT2",
      });
    }

    const total = Number(newInvoice.totalAmount.toFixed(2));
    const autoJournal: JournalEntry = {
      id: `jnl_inv_${id}`,
      entityId: invData.entityId,
      docNumber: newInvoice.invoiceNumber,
      date: newInvoice.issueDate,
      narration: `${isPaid ? "[PAID] " : ""}Sales Invoice ${newInvoice.invoiceNumber} (${newInvoice.customerName})${newInvoice.uploadedPdfName ? ` [PDF: ${newInvoice.uploadedPdfName}]` : ""}`,
      status: "posted",
      lines: journalLines,
      totalDebit: total,
      totalCredit: total,
      createdAt: new Date().toISOString(),
    };

    setJournals((prev) => [autoJournal, ...prev]);

    if (isPaid && options?.updateBankBalance !== false) {
      const entityBanks = bankAccounts.filter((b) => b.entityId === invData.entityId);
      const primaryBankId = entityBanks.find((b) => b.type === "current")?.id || entityBanks[0]?.id;
      if (primaryBankId) {
        setBankAccounts((prev) =>
          prev.map((b) =>
            b.id === primaryBankId ? { ...b, balance: Number((b.balance + total).toFixed(2)) } : b
          )
        );
      }
    }

    showToast(
      `Invoice ${newInvoice.invoiceNumber} (${isPaid ? "PAID" : "ISSUED"}) filed to Sales Ledger & General Ledger.`
    );
  };

  const deleteInvoice = (invoiceId: string) => {
    const target = invoices.find((i) => i.id === invoiceId);
    if (!target) return;

    setInvoices((prev) => prev.filter((i) => i.id !== invoiceId));
    setJournals((prev) =>
      prev.filter(
        (j) =>
          j.id !== `jnl_inv_${invoiceId}` &&
          !(j.entityId === target.entityId && j.docNumber === target.invoiceNumber && j.id.startsWith("jnl_inv_"))
      )
    );

    if (target.status === "paid") {
      const entityBanks = bankAccounts.filter((b) => b.entityId === target.entityId);
      const primaryBankId = entityBanks.find((b) => b.type === "current")?.id || entityBanks[0]?.id;
      if (primaryBankId) {
        setBankAccounts((prev) =>
          prev.map((b) =>
            b.id === primaryBankId
              ? { ...b, balance: Number(Math.max(0, b.balance - target.totalAmount).toFixed(2)) }
              : b
          )
        );
      }
    }
    showToast(`Deleted invoice ${target.invoiceNumber} and reversed its ledger postings.`, "info");
  };

  const attachPdfToInvoice = (invoiceId: string, fileName: string, dataUrl?: string) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? { ...inv, uploadedPdfName: fileName, uploadedPdfDataUrl: dataUrl || inv.uploadedPdfDataUrl }
          : inv
      )
    );
    showToast(`Attached ${fileName} to invoice record.`);
  };

  const markInvoicePaid = (invoiceId: string) => {
    const target = invoices.find((i) => i.id === invoiceId);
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
    if (target && target.status !== "paid") {
      const entityBanks = bankAccounts.filter((b) => b.entityId === target.entityId);
      const primaryBankId = entityBanks.find((b) => b.type === "current")?.id || entityBanks[0]?.id;
      if (primaryBankId) {
        setBankAccounts((prev) =>
          prev.map((b) =>
            b.id === primaryBankId ? { ...b, balance: Number((b.balance + target.totalAmount).toFixed(2)) } : b
          )
        );
      }
      const settleLines = [
        { accountCode: "1200", debit: target.totalAmount, credit: 0 },
        { accountCode: "1100", debit: 0, credit: target.totalAmount },
      ];
      applyJournalLinesToAdjustments(target.entityId, settleLines);
    }
    showToast(`Invoice settled. Bank Current Account credited & Double-Entry balanced.`);
  };

  const createBill = (
    billData: Omit<SupplierBill, "id">,
    options?: { updateBankBalance?: boolean }
  ) => {
    const id = `bill_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    const isPaid = billData.status === "paid";
    const newBill: SupplierBill = {
      ...billData,
      id,
      amountPaid: isPaid ? billData.totalAmount : billData.amountPaid,
      balanceDue: isPaid ? 0 : billData.balanceDue,
    };
    setBills((prev) =>
      [newBill, ...prev].sort((a, b) => b.issueDate.localeCompare(a.issueDate))
    );

    // Post synchronous Double-Entry Journal using exact Chart of Accounts codes:
    // - 2000 = Business Current Account (Bank), 3000 = Trade Creditors (AP), 3100 = HMRC VAT
    const expCode = newBill.lines[0]?.accountCode || "7020";
    const creditCode = isPaid ? "2000" : "3000";
    const vatCode = billData.entityId === "mercian_automation" ? "3100" : "3000";
    const journalLines: JournalEntry["lines"] = [
      {
        id: `jl_exp_${Date.now()}`,
        accountCode: expCode,
        description: newBill.lines[0]?.description || `Supplier Bill — ${newBill.supplierName}`,
        debit: Number(newBill.subtotal.toFixed(2)),
        credit: 0,
        taxType: newBill.lines[0]?.taxType || "NONE",
      },
      {
        id: `jl_cr_${Date.now()}`,
        accountCode: creditCode,
        description: `${isPaid ? "Settled Supplier Bill" : "Accounts Payable"} ${newBill.billNumber} — ${newBill.supplierName}`,
        debit: 0,
        credit: Number(newBill.totalAmount.toFixed(2)),
        taxType: "NONE",
      },
    ];
    if (newBill.totalTax > 0) {
      journalLines.push({
        id: `jl_ivat_${Date.now()}`,
        accountCode: vatCode,
        description: `Input VAT Reclaim 20% — ${newBill.billNumber}`,
        debit: Number(newBill.totalTax.toFixed(2)),
        credit: 0,
        taxType: "INPUT2",
      });
    }

    const total = Number(newBill.totalAmount.toFixed(2));
    const autoJournal: JournalEntry = {
      id: `jnl_bill_${id}`,
      entityId: billData.entityId,
      docNumber: newBill.billNumber,
      date: newBill.issueDate,
      narration: `${isPaid ? "[PAID] " : ""}Supplier Bill ${newBill.billNumber} (${newBill.supplierName})${newBill.receiptName ? ` [PDF: ${newBill.receiptName}]` : ""}`,
      status: "posted",
      lines: journalLines,
      totalDebit: total,
      totalCredit: total,
      createdAt: new Date().toISOString(),
    };

    setJournals((prev) => [autoJournal, ...prev]);

    if (isPaid && options?.updateBankBalance !== false) {
      const entityBanks = bankAccounts.filter((b) => b.entityId === billData.entityId);
      const primaryBankId = entityBanks.find((b) => b.type === "current")?.id || entityBanks[0]?.id;
      if (primaryBankId) {
        setBankAccounts((prev) =>
          prev.map((b) =>
            b.id === primaryBankId ? { ...b, balance: Number((b.balance - total).toFixed(2)) } : b
          )
        );
      }
    }

    showToast(
      `Supplier Bill ${newBill.billNumber} (${isPaid ? "PAID" : "APPROVED"}) filed to Accounts Payable & General Ledger.`
    );
  };

  const deleteBill = (billId: string) => {
    const target = bills.find((b) => b.id === billId);
    if (!target) return;

    setBills((prev) => prev.filter((b) => b.id !== billId));
    setJournals((prev) =>
      prev.filter(
        (j) =>
          j.id !== `jnl_bill_${billId}` &&
          !(j.entityId === target.entityId && j.docNumber === target.billNumber && j.id.startsWith("jnl_bill_"))
      )
    );

    if (target.status === "paid") {
      const entityBanks = bankAccounts.filter((b) => b.entityId === target.entityId);
      const primaryBankId = entityBanks.find((b) => b.type === "current")?.id || entityBanks[0]?.id;
      if (primaryBankId) {
        setBankAccounts((prev) =>
          prev.map((b) =>
            b.id === primaryBankId
              ? { ...b, balance: Number((b.balance + target.totalAmount).toFixed(2)) }
              : b
          )
        );
      }
    }
    showToast(`Deleted supplier bill ${target.billNumber} and reversed its ledger postings.`, "info");
  };

  const attachPdfToBill = (billId: string, fileName: string, dataUrl?: string) => {
    setBills((prev) =>
      prev.map((b) =>
        b.id === billId
          ? { ...b, receiptName: fileName, receiptDataUrl: dataUrl || b.receiptDataUrl, receiptMimeType: "application/pdf" }
          : b
      )
    );
    showToast(`Attached ${fileName} to expense record.`);
  };

  const addWfhSession = (session: Omit<WfhSession, "id">) => {
    const id = `wfh_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    setWfhSessions((prev) => [{ ...session, id }, ...prev]);
    showToast(`Logged ${session.hours.toFixed(2)} hrs working from home.`);
  };

  const deleteWfhSession = (sessionId: string) => {
    setWfhSessions((prev) => prev.filter((s) => s.id !== sessionId));
    showToast("Deleted work-from-home session.", "info");
  };

  const updateWfhUtilities = (entityId: EntityId, updates: Partial<WfhUtilityConfig>) => {
    const defaults: WfhUtilityConfig = {
      totalRooms: 4,
      businessRooms: 1,
      businessTimePercent: 50,
      monthlyElectricity: 0,
      monthlyGas: 0,
      monthlyWater: 0,
      monthlyCouncilTax: 0,
      monthlyRentOrMortgageInterest: 0,
      monthlyBroadband: 0,
      broadbandBusinessPercent: 50,
      monthlyMobile: 0,
      mobileBusinessPercent: 50,
    };
    setWfhUtilitiesByEntity((prev) => ({
      ...prev,
      [entityId]: { ...(prev[entityId] || defaults), ...updates },
    }));
  };

  const addMileageTrip = (trip: Omit<MileageTrip, "id" | "ratePence" | "claimAmount">) => {
    const entityMilesSoFar = mileageTrips
      .filter((t) => t.entityId === trip.entityId && t.vehicleType === "car_van")
      .reduce((s, t) => s + t.miles, 0);
    // GOV.UK 2026/27 Simplified Mileage: Car/Van 55p first 10,000 miles, 25p thereafter; Motorcycle 24p
    let ratePence = 55;
    let claimAmount = 0;
    if (trip.vehicleType === "motorcycle") {
      ratePence = 24;
      claimAmount = Number((trip.miles * 0.24).toFixed(2));
    } else if (entityMilesSoFar >= 10000) {
      ratePence = 25;
      claimAmount = Number((trip.miles * 0.25).toFixed(2));
    } else if (entityMilesSoFar + trip.miles > 10000) {
      const at55 = 10000 - entityMilesSoFar;
      const at25 = trip.miles - at55;
      ratePence = 55;
      claimAmount = Number((at55 * 0.55 + at25 * 0.25).toFixed(2));
    } else {
      ratePence = 55;
      claimAmount = Number((trip.miles * 0.55).toFixed(2));
    }
    const id = `mile_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    setMileageTrips((prev) => [{ ...trip, id, ratePence, claimAmount }, ...prev]);
    showToast(`Logged ${trip.miles} business miles (£${claimAmount.toFixed(2)} HMRC claim).`);
  };

  const deleteMileageTrip = (tripId: string) => {
    setMileageTrips((prev) => prev.filter((t) => t.id !== tripId));
    showToast("Deleted mileage trip.", "info");
  };

  const markBillPaid = (billId: string) => {
    const target = bills.find((b) => b.id === billId);
    setBills((prev) =>
      prev.map((b) =>
        b.id === billId
          ? { ...b, status: "paid", amountPaid: b.totalAmount, balanceDue: 0 }
          : b
      )
    );
    if (target && target.status !== "paid") {
      const entityBanks = bankAccounts.filter((b) => b.entityId === target.entityId);
      const primaryBankId = entityBanks.find((b) => b.type === "current")?.id || entityBanks[0]?.id;
      if (primaryBankId) {
        setBankAccounts((prev) =>
          prev.map((b) =>
            b.id === primaryBankId ? { ...b, balance: Number((b.balance - target.totalAmount).toFixed(2)) } : b
          )
        );
      }
      const settleLines = [
        { accountCode: "2000", debit: target.totalAmount, credit: 0 },
        { accountCode: "1200", debit: 0, credit: target.totalAmount },
      ];
      applyJournalLinesToAdjustments(target.entityId, settleLines);
    }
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

  const deleteDLAEntry = (entryId: string) => {
    const target = dlaEntries.find((e) => e.id === entryId);
    if (!target) return;
    setDlaEntries((prev) => {
      const remaining = prev.filter((e) => e.id !== entryId);
      // Recalculate running balance sequentially per entity
      const runningByEntity: Record<string, number> = {};
      return remaining.map((entry) => {
        const delta =
          entry.direction === "inflow_to_company" ? entry.amount : -entry.amount;
        const nextBalance = Number(((runningByEntity[entry.entityId] || 0) + delta).toFixed(2));
        runningByEntity[entry.entityId] = nextBalance;
        return { ...entry, runningBalance: nextBalance };
      });
    });
    showToast(`Deleted DLA entry (${target.reference}) and recalculated running balance.`, "info");
  };

  const updateInvoice = (
    invoiceId: string,
    updates: Partial<Omit<SalesInvoice, "id" | "entityId">>
  ) => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== invoiceId) return inv;
        const merged = { ...inv, ...updates };
        const total = Number(merged.totalAmount ?? inv.totalAmount);
        const isPaid = merged.status === "paid";
        return {
          ...merged,
          totalAmount: total,
          amountPaid: isPaid ? total : 0,
          balanceDue: isPaid ? 0 : total,
        };
      })
    );
    showToast("Sales invoice updated and synced to ledger.");
  };

  const updateBill = (
    billId: string,
    updates: Partial<Omit<SupplierBill, "id" | "entityId">>
  ) => {
    setBills((prev) =>
      prev.map((b) => {
        if (b.id !== billId) return b;
        const merged = { ...b, ...updates };
        const total = Number(merged.totalAmount ?? b.totalAmount);
        const isPaid = merged.status === "paid";
        return {
          ...merged,
          totalAmount: total,
          amountPaid: isPaid ? total : 0,
          balanceDue: isPaid ? 0 : total,
        };
      })
    );
    showToast("Supplier bill updated and synced to ledger.");
  };

  const updateBankTransaction = (
    txId: string,
    updates: Partial<Omit<BankFeedTransaction, "id" | "entityId">>
  ) => {
    setBankFeed((prev) =>
      prev.map((tx) => (tx.id === txId ? { ...tx, ...updates } : tx))
    );
    showToast("Bank transaction updated.");
  };

  const updateDLAEntry = (
    entryId: string,
    updates: Partial<Omit<DLAEntry, "id" | "entityId" | "runningBalance">>
  ) => {
    setDlaEntries((prev) => {
      const updatedList = prev.map((e) => (e.id === entryId ? { ...e, ...updates } : e));
      const runningByEntity: Record<string, number> = {};
      return updatedList.map((entry) => {
        const delta =
          entry.direction === "inflow_to_company" ? entry.amount : -entry.amount;
        const nextBalance = Number(((runningByEntity[entry.entityId] || 0) + delta).toFixed(2));
        runningByEntity[entry.entityId] = nextBalance;
        return { ...entry, runningBalance: nextBalance };
      });
    });
    showToast("Director's Loan / Owner Capital entry updated and balance recalculated.");
  };

  const createProperty = (propData: Omit<PropertyAsset, "id">) => {
    const id = `prop_${Date.now()}`;
    const newProp: PropertyAsset = {
      tenure: "Freehold",
      customExpenses: [],
      ...propData,
      id,
    };
    setProperties((prev) => [newProp, ...prev]);
    showToast(`New Property Asset registered at ${newProp.addressLine1}.`);
  };

  const updateProperty = (
    propertyId: string,
    updates: Partial<Omit<PropertyAsset, "id" | "entityId">>
  ) => {
    setProperties((prev) =>
      prev.map((p) => (p.id === propertyId ? { ...p, ...updates } : p))
    );
    showToast("Property portfolio record updated and synced.");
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
        const acct = getAccountByCode(line.accountCode, activeEntityId);
        const creditNormal = acct ? isCreditNormal(acct.classification) : false;
        // Debit-normal: debit increases, credit decreases
        // Credit-normal: credit increases, debit decreases
        const net = creditNormal
          ? (line.credit || 0) - (line.debit || 0)
          : (line.debit || 0) - (line.credit || 0);
        next[line.accountCode] = (next[line.accountCode] || 0) + net;
      }
      return next;
    });
    showToast(`Manual Journal ${docNumber} posted to General Ledger.`);
  };

  const deleteBankTransaction = (txId: string) => {
    const target = bankFeed.find((tx) => tx.id === txId);
    if (!target) return;
    setBankFeed((prev) => prev.filter((tx) => tx.id !== txId));
    if (target.status === "reconciled" && !target.id.startsWith("starling_")) {
      setBankAccounts((prev) =>
        prev.map((b) =>
          b.id === target.bankAccountId
            ? { ...b, balance: Number((b.balance - target.amount).toFixed(2)) }
            : b
        )
      );
    }
    showToast("Deleted bank transaction and updated treasury balance.", "info");
  };

  const deleteProperty = (propertyId: string) => {
    setProperties((prev) => prev.filter((p) => p.id !== propertyId));
    showToast("Removed property asset from portfolio.", "info");
  };

  const deleteJournal = (journalId: string) => {
    setJournals((prev) => prev.filter((j) => j.id !== journalId));
    showToast("Deleted journal voucher and recalculated trial balance.", "info");
  };

  const clearEntityData = (entityId: EntityId) => {
    setInvoices((prev) => prev.filter((i) => i.entityId !== entityId));
    setBills((prev) => prev.filter((b) => b.entityId !== entityId));
    setBankFeed((prev) => prev.filter((tx) => tx.entityId !== entityId));
    setDlaEntries((prev) => prev.filter((d) => d.entityId !== entityId));
    setProperties((prev) => prev.filter((p) => p.entityId !== entityId));
    setJournals((prev) => prev.filter((j) => j.entityId !== entityId));
    setBankAccounts((prev) =>
      prev.map((b) => (b.entityId === entityId ? { ...b, balance: 0 } : b))
    );
    setAccountAdjustments({});
    showToast(`All records cleared for ${entities[entityId]?.name || entityId}. Clean ledger ready.`);
  };

  const resetEntitySampleData = (entityId: EntityId) => {
    clearEntityData(entityId);
    showToast(`Ledger reset to blank zero-slate for ${entities[entityId]?.name || entityId}. Ready for real data.`);
  };

  const addBankAccount = (accData: Omit<BankAccount, "id">) => {
    const id = `bank_${Date.now()}`;
    const newAcc: BankAccount = { ...accData, id };
    setBankAccounts((prev) => [...prev, newAcc]);
    showToast(`Bank account '${newAcc.name}' added to entity treasury.`);
  };

  const updateBankAccount = (id: string, updates: Partial<BankAccount>) => {
    setBankAccounts((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updates } : b))
    );
    showToast(`Bank account details updated.`);
  };

  const deleteBankAccount = (id: string) => {
    const target = bankAccounts.find((b) => b.id === id);
    if (!target) return;
    setBankAccounts((prev) => prev.filter((b) => b.id !== id));
    showToast(`Removed bank account '${target.name}'.`, "info");
  };

  const syncStarlingAccounts = (
    synced: StarlingSyncedAccount[],
    options?: { silent?: boolean }
  ) => {
    const normalise = (v: string) => String(v || "").replace(/\D/g, "");
    let accountsAdded = 0;
    let accountsUpdated = 0;
    let transactionsAdded = 0;

    // Automatically strip legacy £0 dummy placeholder cards when live Starling sync runs
    const legacyDummyIds = new Set([
      "bank_mwa_starling",
      "bank_mwa_tax",
      "bank_mwa_stripe",
      "bank_lw_tide",
      "bank_lw_reserve",
      "bank_lw_deposit",
    ]);
    const nextAccounts = bankAccounts.filter(
      (b) => !(legacyDummyIds.has(b.id) && b.balance === 0)
    );
    const accountIdByUid: Record<string, string> = {};

    for (const s of synced) {
      const match = nextAccounts.find(
        (b) =>
          b.entityId === activeEntityId &&
          normalise(b.accountNumber) !== "" &&
          normalise(b.accountNumber) === normalise(s.accountNumber) &&
          normalise(b.sortCode) === normalise(s.sortCode)
      );
      const liveBalance = Number((s.effectiveBalance ?? s.clearedBalance ?? 0).toFixed(2));
      if (match) {
        const idx = nextAccounts.indexOf(match);
        nextAccounts[idx] = {
          ...match,
          bankName: "Starling Bank (Live)",
          balance: liveBalance,
          lastReconciledDate: new Date().toISOString().split("T")[0],
        };
        accountIdByUid[s.accountUid] = match.id;
        accountsUpdated++;
      } else {
        const id = `bank_starling_${s.accountUid.slice(0, 12)}`;
        nextAccounts.push({
          id,
          entityId: activeEntityId,
          name: s.name || "Starling Account",
          bankName: "Starling Bank (Live)",
          accountNumber: s.accountNumber,
          sortCode: s.sortCode,
          type: "current",
          balance: liveBalance,
          currency: "GBP",
          lastReconciledDate: new Date().toISOString().split("T")[0],
        });
        accountIdByUid[s.accountUid] = id;
        accountsAdded++;
      }
    }

    const existingMap = new Map(bankFeed.map((tx) => [tx.id, tx]));
    const newTxs: BankFeedTransaction[] = [];
    for (const s of synced) {
      for (const t of s.transactions || []) {
        const id = `starling_${t.feedItemUid}`;
        const cls = classifyStarlingTransaction(t.description, t.type);
        if (existingMap.has(id)) {
          // Upgrade legacy generic 5000/7020 classifications on existing Starling items to smart UK categories
          const existing = existingMap.get(id)!;
          if (
            (existing.matchedNominalCode === "5000" || existing.matchedNominalCode === "7020" || !existing.matchedNominalCode) &&
            cls.code !== existing.matchedNominalCode
          ) {
            existingMap.set(id, {
              ...existing,
              status: "reconciled",
              matchedNominalCode: cls.code,
              suggestedAccountCode: cls.code,
              confidenceScore: cls.confidence,
            });
          }
          continue;
        }
        newTxs.push({
          id,
          bankAccountId: accountIdByUid[s.accountUid],
          entityId: activeEntityId,
          date: t.date,
          description: t.description,
          amount: t.amount,
          type: t.type,
          status: "reconciled",
          matchedNominalCode: cls.code,
          suggestedAccountCode: cls.code,
          confidenceScore: cls.confidence,
          attachmentName: "Starling Live Feed",
        });
      }
    }
    transactionsAdded = newTxs.length;

    setBankAccounts(nextAccounts);
    setBankFeed(
      [...newTxs, ...Array.from(existingMap.values())].sort((a, b) =>
        b.date.localeCompare(a.date)
      )
    );

    // Auto-mirror Starling client payments (Code 5000) -> Paid Sales Invoices
    // and Starling allowable business expenses (Codes 7020-7070) -> Paid Supplier Bills
    // (Idempotent by feedItemUid; skipped in accounts useMemo to guarantee zero double-counting!)
    const mirroredInvoices: SalesInvoice[] = [];
    const mirroredBills: SupplierBill[] = [];

    for (const s of synced) {
      for (const t of s.transactions || []) {
        const cls = classifyStarlingTransaction(t.description, t.type);
        const absAmt = Number(Math.abs(t.amount).toFixed(2));
        if (absAmt <= 0) continue;

        const parts = t.description.split("—").map((p) => p.trim());
        const partyName = parts[0] || "Starling Counterparty";
        const rawRef = parts[1] || `ST-${t.feedItemUid.slice(0, 6).toUpperCase()}`;

        if (t.type === "credit" && cls.code === "5000") {
          const mirrorId = `inv_starling_${t.feedItemUid}`;
          const alreadyExists = invoices.some(
            (i) =>
              i.id === mirrorId ||
              (i.entityId === activeEntityId &&
                Math.abs(i.totalAmount - absAmt) < 0.02 &&
                i.customerName.toLowerCase().includes(partyName.slice(0, 6).toLowerCase()))
          );
          if (!alreadyExists) {
            mirroredInvoices.push({
              id: mirrorId,
              entityId: activeEntityId,
              invoiceNumber: rawRef,
              customerName: partyName,
              customerEmail: "",
              customerAddress: "",
              issueDate: t.date,
              dueDate: t.date,
              status: "paid",
              lineAmountTypes: "Exclusive",
              lines: [
                {
                  id: `sline_${t.feedItemUid}`,
                  description: `Starling Client Payment — ${t.description}`,
                  quantity: 1,
                  unitAmount: absAmt,
                  accountCode: "5000",
                  taxType: "NONE",
                  netAmount: absAmt,
                  taxAmount: 0,
                  totalAmount: absAmt,
                },
              ],
              subtotal: absAmt,
              totalTax: 0,
              totalAmount: absAmt,
              amountPaid: absAmt,
              balanceDue: 0,
              notes: "Auto-synced from Starling Bank Live Feed. Attach matching PDF invoice anytime.",
            });
          }
        } else if (
          t.type === "debit" &&
          ["7010", "7020", "7030", "7040", "7050", "7060", "7070"].includes(cls.code)
        ) {
          const mirrorId = `bill_starling_${t.feedItemUid}`;
          const alreadyExists = bills.some((b) => b.id === mirrorId);
          if (!alreadyExists) {
            mirroredBills.push({
              id: mirrorId,
              entityId: activeEntityId,
              billNumber: rawRef,
              supplierName: partyName,
              issueDate: t.date,
              dueDate: t.date,
              status: "paid",
              lines: [
                {
                  id: `sbline_${t.feedItemUid}`,
                  description: t.description,
                  accountCode: cls.code,
                  amount: absAmt,
                  taxType: "NONE",
                  taxAmount: 0,
                },
              ],
              subtotal: absAmt,
              totalTax: 0,
              totalAmount: absAmt,
              amountPaid: absAmt,
              balanceDue: 0,
              receiptName: "Starling Live Payment",
            });
          }
        }
      }
    }

    if (mirroredInvoices.length > 0) {
      setInvoices((prev) => {
        const existingIds = new Set(prev.map((i) => i.id));
        const toAdd = mirroredInvoices.filter((i) => !existingIds.has(i.id));
        return [...toAdd, ...prev].sort((a, b) => b.issueDate.localeCompare(a.issueDate));
      });
    }
    if (mirroredBills.length > 0) {
      setBills((prev) => {
        const existingIds = new Set(prev.map((b) => b.id));
        const toAdd = mirroredBills.filter((b) => !existingIds.has(b.id));
        return [...toAdd, ...prev].sort((a, b) => b.issueDate.localeCompare(a.issueDate));
      });
    }

    if (!options?.silent) {
      showToast(
        `Starling synced: ${accountsUpdated + accountsAdded} live account, ${transactionsAdded} feed items (${mirroredInvoices.length} client payments, ${mirroredBills.length} expenses).`
      );
    }
    return { accountsAdded, accountsUpdated, transactionsAdded };
  };

  const commitIngestionBatch = (rows: IngestionStatementRow[]) => {
    const approvedRows = rows.filter((r) => r.status === "approved" || r.status === "pending");
    if (approvedRows.length === 0) {
      showToast("No transactions selected for ingestion.", "error");
      return { committedCount: 0, totalInflow: 0, totalOutflow: 0 };
    }

    // Deduplicate against existing bankFeed entries for activeEntityId
    const existingEntityFeed = bankFeed.filter((tx) => tx.entityId === activeEntityId);
    const existingExternalIds = new Set(
      existingEntityFeed.map((tx) => tx.externalTransactionId).filter(Boolean) as string[]
    );
    const existingFingerprints = new Set(
      existingEntityFeed.map(
        (tx) => `${tx.date}|${Number(tx.amount).toFixed(2)}|${tx.description.toLowerCase().trim()}`
      )
    );

    const uniqueRows: IngestionStatementRow[] = [];
    let skippedDuplicates = 0;

    for (const row of approvedRows) {
      const signedAmt = row.type === "credit" ? Math.abs(row.amount) : -Math.abs(row.amount);
      const fp = `${row.date}|${Number(signedAmt).toFixed(2)}|${row.description.toLowerCase().trim()}`;
      const isDupById = Boolean(row.externalTransactionId && existingExternalIds.has(row.externalTransactionId));
      const isDupByFp = existingFingerprints.has(fp);

      if (isDupById || isDupByFp) {
        skippedDuplicates++;
        continue;
      }

      if (row.externalTransactionId) existingExternalIds.add(row.externalTransactionId);
      existingFingerprints.add(fp);
      uniqueRows.push(row);
    }

    if (uniqueRows.length === 0) {
      showToast(
        `All ${skippedDuplicates} transactions were already in your ledger (duplicates safely skipped).`,
        "info"
      );
      return { committedCount: 0, totalInflow: 0, totalOutflow: 0 };
    }

    let totalInflow = 0;
    let totalOutflow = 0;
    const newFeedTxs: BankFeedTransaction[] = [];
    const newDlaEntries: Array<Omit<DLAEntry, "runningBalance">> = [];
    const entityBanks = bankAccounts.filter((b) => b.entityId === activeEntityId);
    const detectedBankName =
      uniqueRows.find((r) => r.bankName)?.bankName ||
      (activeEntityId === "legacy_wealth" ? "Tide Banking" : "Starling Bank");
    const detectedSortCode =
      uniqueRows.find((r) => r.sortCode)?.sortCode ||
      (detectedBankName.toLowerCase().includes("tide") ? "04-06-05" : "60-83-71");
    const detectedAcctNum = uniqueRows.find((r) => r.accountNumber)?.accountNumber || "AUTO-SYNC";

    // Match an existing bank account for this specific bank (by bankName or accountNumber),
    // so multi-bank entities (e.g. Tide + Barclays + Starling) never overwrite each other's balances.
    const existingMatchingBank =
      entityBanks.find(
        (b) =>
          (detectedAcctNum !== "AUTO-SYNC" && b.accountNumber === detectedAcctNum) ||
          b.bankName.toLowerCase() === detectedBankName.toLowerCase() ||
          b.name.toLowerCase().includes(detectedBankName.split(" ")[0].toLowerCase())
      ) || null;
    const targetBankId = existingMatchingBank?.id || `bank_${activeEntityId}_${detectedBankName.toLowerCase().replace(/[^a-z0-9]/g, "")}_${Date.now()}`;

    // Track adjustments to nominal accounts (using 2000 = Business Current Account)
    const adjustmentsDelta: Record<string, number> = {};

    // Sort batch chronologically before posting to feed, DLA, & journals
    const orderedRows = [...uniqueRows].sort((a, b) => a.date.localeCompare(b.date));
    const batchJournals: JournalEntry[] = [];
    const ts = Date.now();

    orderedRows.forEach((row, idx) => {
      const isCredit = row.type === "credit";
      const absAmt = Number(Math.abs(row.amount).toFixed(2));

      if (isCredit) {
        totalInflow = Number((totalInflow + absAmt).toFixed(2));
      } else {
        totalOutflow = Number((totalOutflow + absAmt).toFixed(2));
      }

      const targetCode = row.accountCode || (isCredit ? "5000" : "7050");

      newFeedTxs.push({
        id: `feed_${ts}_${idx}`,
        bankAccountId: targetBankId,
        entityId: activeEntityId,
        date: row.date,
        description: row.description,
        amount: isCredit ? absAmt : -absAmt,
        type: row.type,
        status: "reconciled",
        matchedNominalCode: targetCode,
        suggestedAccountCode: targetCode,
        confidenceScore: row.confidence,
        attachmentName: row.sourceFile,
        externalTransactionId: row.externalTransactionId,
        clearedBalance: row.clearedBalance,
        bankCategory: row.bankCategory,
        transactionType: row.transactionType,
      });

      const targetAcct = getAccountByCode(targetCode, activeEntityId);
      const isTargetCreditNormal = targetAcct ? isCreditNormal(targetAcct.classification) : false;

      // Double-entry update: Cash leg is ALWAYS Nominal 2000 (Current Asset — Debit normal)
      if (isCredit) {
        adjustmentsDelta["2000"] = Number(((adjustmentsDelta["2000"] || 0) + absAmt).toFixed(2));
        const netDelta = isTargetCreditNormal ? absAmt : -absAmt;
        adjustmentsDelta[targetCode] = Number(((adjustmentsDelta[targetCode] || 0) + netDelta).toFixed(2));
      } else {
        adjustmentsDelta["2000"] = Number(((adjustmentsDelta["2000"] || 0) - absAmt).toFixed(2));
        const netDelta = isTargetCreditNormal ? -absAmt : absAmt;
        adjustmentsDelta[targetCode] = Number(((adjustmentsDelta[targetCode] || 0) + netDelta).toFixed(2));
      }

      // Auto-sync Director's Loan Account (Nominal 3200) to DLA Ledger
      if (targetCode === "3200") {
        newDlaEntries.push({
          id: `dla_ing_${ts}_${idx}`,
          entityId: activeEntityId,
          date: row.date,
          description: row.description,
          type: isCredit ? "injection" : "repayment",
          amount: absAmt,
          direction: isCredit ? "inflow_to_company" : "outflow_to_director",
          reference: row.rawReference || row.externalTransactionId || `DLA-${row.date.replace(/-/g, "")}`,
        });
      }

      batchJournals.push({
        id: `jnl_ing_${ts}_${idx}`,
        entityId: activeEntityId,
        docNumber: row.rawReference || `ING-${row.date.replace(/-/g, "")}-${String(idx + 1).padStart(2, "0")}`,
        date: row.date,
        narration: `${row.description}${row.sourceFile ? ` [${row.sourceFile}]` : ""}`,
        status: "posted",
        totalDebit: absAmt,
        totalCredit: absAmt,
        createdAt: new Date().toISOString(),
        lines: isCredit
          ? [
              { id: `jl_d_${ts}_${idx}`, accountCode: "2000", description: row.description, debit: absAmt, credit: 0, taxType: "NONE" },
              { id: `jl_c_${ts}_${idx}`, accountCode: targetCode, description: row.description, debit: 0, credit: absAmt, taxType: row.taxType },
            ]
          : [
              { id: `jl_d_${ts}_${idx}`, accountCode: targetCode, description: row.description, debit: absAmt, credit: 0, taxType: row.taxType },
              { id: `jl_c_${ts}_${idx}`, accountCode: "2000", description: row.description, debit: 0, credit: absAmt, taxType: "NONE" },
            ],
      });
    });

    const netCashChange = Number((totalInflow - totalOutflow).toFixed(2));
    const latestDate = orderedRows[orderedRows.length - 1]?.date || new Date().toISOString().split("T")[0];
    // Find latest statement cleared balance if available (rows are sorted oldest -> newest)
    const latestClearedRow = [...orderedRows].reverse().find((r) => typeof r.clearedBalance === "number");

    if (!existingMatchingBank) {
      const shortBank = detectedBankName.replace(/\s+(UK\s+)?Plc$/i, "").replace(/\s+Group$/i, "");
      const newBank: BankAccount = {
        id: targetBankId,
        entityId: activeEntityId,
        name: shortBank.toLowerCase().includes("bank")
          ? `${shortBank} Business Current Account`
          : `${shortBank} Business Current Account`,
        bankName: detectedBankName,
        accountNumber: detectedAcctNum,
        sortCode: detectedSortCode,
        type: "current",
        balance:
          typeof latestClearedRow?.clearedBalance === "number"
            ? latestClearedRow.clearedBalance
            : netCashChange,
        currency: "GBP",
        lastReconciledDate: latestDate,
      };
      setBankAccounts((prev) => [...prev, newBank]);
    } else {
      setBankAccounts((prev) =>
        prev.map((b) =>
          b.id === targetBankId
            ? {
                ...b,
                balance:
                  typeof latestClearedRow?.clearedBalance === "number" && existingEntityFeed.length === 0
                    ? latestClearedRow.clearedBalance
                    : Number((b.balance + netCashChange).toFixed(2)),
                lastReconciledDate: latestDate,
              }
            : b
        )
      );
    }

    setBankFeed((prev) =>
      [...newFeedTxs, ...prev].sort((a, b) => b.date.localeCompare(a.date))
    );
    setJournals((prev) => [...batchJournals, ...prev]);

    if (newDlaEntries.length > 0) {
      setDlaEntries((prev) => {
        const merged = [
          ...prev,
          ...newDlaEntries.map((e) => ({ ...e, runningBalance: 0 })),
        ].sort((a, b) => a.date.localeCompare(b.date));
        const runningByEntity: Record<string, number> = {};
        return merged.map((entry) => {
          const delta = entry.direction === "inflow_to_company" ? entry.amount : -entry.amount;
          const nextBalance = Number(((runningByEntity[entry.entityId] || 0) + delta).toFixed(2));
          runningByEntity[entry.entityId] = nextBalance;
          return { ...entry, runningBalance: nextBalance };
        });
      });
    }

    setAccountAdjustments((prev) => {
      const next = { ...prev };
      Object.entries(adjustmentsDelta).forEach(([code, delta]) => {
        next[code] = Number(((next[code] || 0) + delta).toFixed(2));
      });
      return next;
    });

    const dlaSuffix = newDlaEntries.length > 0 ? ` · ${newDlaEntries.length} DLA entries synced` : "";
    const dupSuffix = skippedDuplicates > 0 ? ` · ${skippedDuplicates} duplicates skipped` : "";
    showToast(
      `Ingested ${uniqueRows.length} transactions (Net cash: £${netCashChange.toLocaleString(undefined, { minimumFractionDigits: 2 })})${dlaSuffix}${dupSuffix}.`,
      "success"
    );

    return {
      committedCount: uniqueRows.length,
      totalInflow,
      totalOutflow,
    };
  };

  const toggleMobileMenu = () => setIsMobileMenuOpen((prev) => !prev);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <AccountingContext.Provider
      value={{
        entities,
        visibleEntities,
        isMasterAdmin,
        activeEntityId,
        activeEntity,
        switchEntity,
        createEntity,
        updateEntity,
        deleteEntity,
        isAuthenticated: !!currentUser,
        currentUser,
        isAuthLoaded,
        loginUser,
        logoutUser,
        accounts,
        invoices,
        bills,
        bankAccounts,
        addBankAccount,
        updateBankAccount,
        deleteBankAccount,
        syncStarlingAccounts,
        commitIngestionBatch,
        bankFeed,
        dlaEntries,
        properties,
        journals,
        createInvoice,
        updateInvoice,
        markInvoicePaid,
        deleteInvoice,
        attachPdfToInvoice,
        createBill,
        updateBill,
        markBillPaid,
        deleteBill,
        attachPdfToBill,
        wfhSessions,
        addWfhSession,
        deleteWfhSession,
        wfhUtilitiesByEntity,
        updateWfhUtilities,
        mileageTrips,
        addMileageTrip,
        deleteMileageTrip,
        reconcileFeedTransaction,
        updateBankTransaction,
        deleteBankTransaction,
        createDLAEntry,
        updateDLAEntry,
        deleteDLAEntry,
        createProperty,
        updateProperty,
        deleteProperty,
        createBankTransaction,
        postManualJournal,
        deleteJournal,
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
