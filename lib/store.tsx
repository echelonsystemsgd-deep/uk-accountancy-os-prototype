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
  isCreditNormal,
  getAccountByCode,
} from "./accounting/chartOfAccounts";
import { ENTITY_PROFILES } from "./accounting/entities";
export { ENTITY_PROFILES };

// Initial Data (Clean Zero Slate for live data entry across both clients)
const INITIAL_PROPERTIES: PropertyAsset[] = [];

const INITIAL_BANK_ACCOUNTS: BankAccount[] = [
  {
    id: "bank_lw_1",
    entityId: "legacy_wealth",
    name: "Barclays Business Current Account",
    bankName: "Barclays Bank UK Plc",
    accountNumber: "83920194",
    sortCode: "20-45-78",
    type: "current",
    balance: 0.0,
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
    balance: 0.0,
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
    balance: 0.0,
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
    balance: 0.0,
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
    balance: 0.0,
    currency: "GBP",
  },
];

const INITIAL_INVOICES: SalesInvoice[] = [];
const INITIAL_BILLS: SupplierBill[] = [];
const INITIAL_BANK_FEED: BankFeedTransaction[] = [];
const INITIAL_DLA_ENTRIES: DLAEntry[] = [];
const INITIAL_JOURNALS: JournalEntry[] = [];

export interface AuthUser {
  email: string;
  name: string;
  entityId: EntityId;
}

interface ToastNotification {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

interface AccountingContextType {
  activeEntityId: EntityId;
  activeEntity: AccountingEntity;
  switchEntity: (id: EntityId) => void;
  isAuthenticated: boolean;
  currentUser: AuthUser | null;
  isAuthLoaded: boolean;
  loginUser: (email: string, entityId: EntityId, name: string) => void;
  logoutUser: () => void;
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
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [isAuthLoaded, setIsAuthLoaded] = useState(false);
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

  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Hydrate auth session and entity from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedAuth = localStorage.getItem("mw_auth_user");
      if (storedAuth) {
        try {
          const parsed = JSON.parse(storedAuth);
          if (parsed && parsed.email && parsed.entityId) {
            setCurrentUser(parsed);
            setActiveEntityId(parsed.entityId);
          }
        } catch (e) {
          localStorage.removeItem("mw_auth_user");
        }
      }
      setIsAuthLoaded(true);

      const savedEntity = localStorage.getItem("mwa_active_entity");
      if (savedEntity === "legacy_wealth" || savedEntity === "mercian_automation") {
        setActiveEntityId(savedEntity as EntityId);
      }

      try {
        const savedInvoices = localStorage.getItem("mwa_invoices_v1");
        if (savedInvoices) setInvoices(JSON.parse(savedInvoices));

        const savedBills = localStorage.getItem("mwa_bills_v1");
        if (savedBills) setBills(JSON.parse(savedBills));

        const savedFeed = localStorage.getItem("mwa_bankfeed_v1");
        if (savedFeed) setBankFeed(JSON.parse(savedFeed));

        const savedDla = localStorage.getItem("mwa_dla_v1");
        if (savedDla) setDlaEntries(JSON.parse(savedDla));

        const savedProps = localStorage.getItem("mwa_properties_v1");
        if (savedProps) setProperties(JSON.parse(savedProps));

        const savedJournals = localStorage.getItem("mwa_journals_v1");
        if (savedJournals) setJournals(JSON.parse(savedJournals));

        const savedAdjustments = localStorage.getItem("mwa_adjustments_v1");
        if (savedAdjustments) setAccountAdjustments(JSON.parse(savedAdjustments));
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
    } catch {}
  }, [invoices, isDataLoaded]);

  useEffect(() => {
    if (!isDataLoaded || typeof window === "undefined") return;
    try {
      localStorage.setItem("mwa_bills_v1", JSON.stringify(bills));
    } catch {}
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
      localStorage.setItem("mwa_adjustments_v1", JSON.stringify(accountAdjustments));
    } catch {}
  }, [accountAdjustments, isDataLoaded]);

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
    }
    showToast("Signed out of secure session.", "info");
  };

  const switchEntity = (id: EntityId) => {
    setActiveEntityId(id);
    if (typeof window !== "undefined") {
      localStorage.setItem("mwa_active_entity", id);
      if (currentUser) {
        const updated = { ...currentUser, entityId: id };
        setCurrentUser(updated);
        localStorage.setItem("mw_auth_user", JSON.stringify(updated));
      }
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
    clearEntityData(entityId);
    showToast(`Ledger reset to blank zero-slate for ${ENTITY_PROFILES[entityId].name}. Ready for real data.`);
  };

  const toggleMobileMenu = () => setIsMobileMenuOpen((prev) => !prev);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <AccountingContext.Provider
      value={{
        activeEntityId,
        activeEntity,
        switchEntity,
        isAuthenticated: !!currentUser,
        currentUser,
        isAuthLoaded,
        loginUser,
        logoutUser,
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
