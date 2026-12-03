export type EntityId = string;

export interface AccountingEntity {
  id: EntityId;
  name: string;
  legalName: string;
  companyNumber: string;
  utrNumber?: string;
  accountingBasis?: 'cash' | 'accruals';
  entityType: 'spv_property' | 'trading_agency';
  tagline: string;
  vatRegistered: boolean;
  vatNumber?: string;
  vatScheme?: 'standard_20' | 'flat_rate' | 'exempt';
  currency: 'GBP';
  financialYearEndMonth: number;
  incorporationDate: string;
  registeredOffice: string;
  primaryDirector: string;
}

export interface WfhSession {
  id: string;
  entityId: EntityId;
  date: string;
  startTime: string;
  endTime: string;
  hours: number;
  note: string;
}

export interface WfhUtilityConfig {
  totalRooms: number;
  businessRooms: number;
  businessTimePercent: number;
  monthlyElectricity: number;
  monthlyGas: number;
  monthlyWater: number;
  monthlyCouncilTax: number;
  monthlyRentOrMortgageInterest: number;
  monthlyBroadband: number;
  broadbandBusinessPercent: number;
  monthlyMobile: number;
  mobileBusinessPercent: number;
}

export interface MileageTrip {
  id: string;
  entityId: EntityId;
  date: string;
  fromLocation: string;
  toLocation: string;
  purpose: string;
  vehicleType: 'car_van' | 'motorcycle';
  miles: number;
  ratePence: number;
  claimAmount: number;
}

export type AccountClassification =
  | 'FixedAsset'
  | 'CurrentAsset'
  | 'CurrentLiability'
  | 'LongTermLiability'
  | 'Equity'
  | 'Revenue'
  | 'CostOfSales'
  | 'OperatingExpense';

export type UKTaxType =
  | 'OUTPUT2'        // 20% VAT on Sales (Income)
  | 'INPUT2'         // 20% VAT on Purchases (Expenses)
  | 'RROUTPUT'       // 5% Reduced Rate on Sales
  | 'RRINPUT'        // 5% Reduced Rate on Expenses
  | 'ZERORATEDOUTPUT'// 0% Zero-rated Sales
  | 'ZERORATEDINPUT' // 0% Zero-rated Purchases
  | 'EXEMPTOUTPUT'   // Exempt Sales (e.g. residential rent)
  | 'EXEMPTEXPENSES' // Exempt Purchases (e.g. bank charges, insurance)
  | 'NONE'           // No VAT / Out of Scope (e.g. DLA, wages, dividends)
  | 'REVERSECHARGES'; // Construction / Cross-border reverse charge

export interface NominalAccount {
  code: string;
  name: string;
  classification: AccountClassification;
  defaultTaxType: UKTaxType;
  description: string;
  balance: number;
  isSystem?: boolean;
}

export interface JournalLine {
  id: string;
  accountCode: string;
  accountName?: string;
  description: string;
  debit: number;
  credit: number;
  taxType: UKTaxType;
  propertyId?: string;
}

export interface JournalEntry {
  id: string;
  entityId: EntityId;
  docNumber: string;
  date: string;
  narration: string;
  status: 'draft' | 'posted';
  lines: JournalLine[];
  totalDebit: number;
  totalCredit: number;
  createdAt: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitAmount: number;
  accountCode: string;
  taxType: UKTaxType;
  netAmount: number;
  taxAmount: number;
  totalAmount: number;
}

export interface SalesInvoice {
  id: string;
  entityId: EntityId;
  invoiceNumber: string;
  customerName: string;
  customerEmail: string;
  customerAddress: string;
  issueDate: string;
  dueDate: string;
  status: 'draft' | 'issued' | 'paid' | 'overdue' | 'voided';
  lineAmountTypes: 'Exclusive' | 'Inclusive' | 'NoTax';
  lines: InvoiceLineItem[];
  subtotal: number;
  totalTax: number;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  notes?: string;
  pdfUrl?: string;
  uploadedPdfName?: string;
  uploadedPdfDataUrl?: string;
}

export interface SupplierBillLineItem {
  id: string;
  description: string;
  accountCode: string;
  amount: number;
  taxType: UKTaxType;
  taxAmount: number;
  propertyId?: string;
}

export interface SupplierBill {
  id: string;
  entityId: EntityId;
  billNumber: string;
  supplierName: string;
  supplierEmail?: string;
  issueDate: string;
  dueDate: string;
  status: 'draft' | 'approved' | 'paid' | 'overdue';
  lines: SupplierBillLineItem[];
  subtotal: number;
  totalTax: number;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  receiptName?: string;
  receiptDataUrl?: string;
  receiptMimeType?: string;
  receiptSize?: number;
  isCapitalExpense?: boolean;
}

export interface BankAccount {
  id: string;
  entityId: EntityId;
  name: string;
  bankName: string;
  accountNumber: string;
  sortCode: string;
  type: 'current' | 'reserve' | 'savings' | 'clearing';
  balance: number;
  currency: 'GBP';
  lastReconciledDate?: string;
}

export interface BankFeedTransaction {
  id: string;
  bankAccountId: string;
  entityId: EntityId;
  date: string;
  description: string;
  amount: number; // positive = credit (inflow), negative = debit (outflow)
  type: 'credit' | 'debit';
  status: 'unreconciled' | 'matched' | 'reconciled';
  matchedInvoiceId?: string;
  matchedBillId?: string;
  matchedNominalCode?: string;
  suggestedAccountCode?: string;
  confidenceScore?: number;
  attachmentName?: string;
  attachmentDataUrl?: string;
  externalTransactionId?: string;
  clearedBalance?: number;
  bankCategory?: string;
  transactionType?: string;
}

export interface DLAEntry {
  id: string;
  entityId: EntityId;
  date: string;
  description: string;
  type: 'injection' | 'repayment' | 'personal_expense_paid' | 'drawing';
  amount: number;
  direction: 'inflow_to_company' | 'outflow_to_director';
  runningBalance: number; // Positive = company owes director, Negative = director overdrawn (S455 alert)
  reference: string;
}

export interface PropertyRecurringExpense {
  id: string;
  label: string;
  amount: number;
  frequency: 'monthly' | 'quarterly' | 'annual';
  notes?: string;
}

export interface PropertyAsset {
  id: string;
  entityId: EntityId;
  addressLine1: string;
  city: string;
  postcode: string;
  purchaseDate: string;
  purchasePrice: number;
  currentValuation: number;
  monthlyRent: number;
  mortgageLender: string;
  mortgageBalance: number;
  monthlyMortgagePayment: number;
  monthlyMortgageInterest: number;
  tenantName: string;
  tenancyStart: string;
  tenancyEnd: string;
  depositSchemeRef: string;
  rentStatus: 'current' | 'arrears' | 'vacant';
  capitalAdditionsTotal: number;
  // Dynamic per-property statutory, letting & recurring expense fields
  tenure?: 'Freehold' | 'Leasehold' | 'Share of Freehold' | 'Commercial';
  leaseYearsRemaining?: number;
  titleNumber?: string;
  mortgageType?: 'interest_only' | 'repayment' | 'unencumbered';
  mortgageAccountRef?: string;
  mortgageInterestRate?: number;
  lettingAgentName?: string;
  lettingAgentFeePercent?: number;
  lettingAgentVatApplicable?: boolean;
  groundRentAnnual?: number;
  serviceChargeAnnual?: number;
  insuranceAnnual?: number;
  maintenanceReserveMonthly?: number;
  customExpenses?: PropertyRecurringExpense[];
  notes?: string;
}

export interface CT600Computation {
  entityId: EntityId;
  financialYear: string;
  turnover: number;
  costOfSales: number;
  grossProfit: number;
  operatingExpenses: number;
  allowableMortgageInterest: number; // S24 100% relief for SPV
  taxableProfit: number;
  smallProfitsTaxRate: number; // 19%
  mainTaxRate: number; // 25%
  marginalReliefApplied: number;
  corporationTaxDue: number;
  effectiveTaxRate: number;
  dueDate: string;
  paymentDeadline: string;
}

export interface VatReturnBoxReport {
  entityId: EntityId;
  period: string;
  box1VatDueOnSales: number;
  box2VatDueOnAcquisitions: number;
  box3TotalVatDue: number;
  box4VatReclaimedOnPurchases: number;
  box5NetVatPayable: number;
  box6TotalSalesExVat: number;
  box7TotalPurchasesExVat: number;
  box8TotalSuppliesExVat: number;
  box9TotalAcquisitionsExVat: number;
  dueDate: string;
  status: 'draft' | 'ready_to_file' | 'filed';
}

export type UKBankCode =
  | 'tide'
  | 'starling'
  | 'barclays'
  | 'monzo'
  | 'revolut'
  | 'hsbc'
  | 'natwest'
  | 'lloyds'
  | 'santander'
  | 'metro'
  | 'other';

export interface UKBankOption {
  code: UKBankCode;
  name: string;
  clearingHouse: string;
  defaultSortCode: string;
  logoColor: string;
}

export interface IngestionStatementRow {
  id: string;
  date: string;
  description: string;
  counterparty: string;
  amount: number; // positive = credit (inflow), negative = debit (outflow)
  type: 'credit' | 'debit';
  accountCode: string;
  accountName: string;
  taxType: UKTaxType;
  confidence: number;
  reasoning: string;
  status: 'pending' | 'approved' | 'rejected';
  propertyId?: string;
  sourceFile?: string;
  rawReference?: string;
  externalTransactionId?: string;
  clearedBalance?: number;
  bankCategory?: string;
  transactionType?: string;
  bankName?: string;
  sortCode?: string;
  accountNumber?: string;
}

export interface AccountantVerificationPackData {
  entity: AccountingEntity;
  reportingPeriod: string;
  generatedAt: string;
  accountantName?: string;
  accountantFirm?: string;
  pnl: {
    turnover: number;
    costOfSales: number;
    grossProfit: number;
    operatingExpenses: number;
    netProfitBeforeTax: number;
    breakdown: Array<{ code: string; name: string; amount: number }>;
  };
  balanceSheet: {
    fixedAssets: number;
    currentAssets: number;
    currentLiabilities: number;
    netCurrentAssets: number;
    totalAssetsLessCurrentLiabilities: number;
    equity: number;
  };
  ct600: CT600Computation;
  vatReturn?: VatReturnBoxReport;
  propertySchedule?: {
    properties: PropertyAsset[];
    totalValue: number;
    totalMortgageDebt: number;
    annualGrossRental: number;
    s24AllowableInterest: number;
  };
  dlaSummary: {
    closingBalance: number;
    isOverdrawn: boolean;
    s455TaxRisk: number;
    entriesCount: number;
  };
  auditTrail: {
    totalJournals: number;
    totalDebits: number;
    totalCredits: number;
    isBalanced: boolean;
  };
  filedDocuments?: Array<{
    date: string;
    reference: string;
    counterparty: string;
    docType: 'Sales Invoice' | 'Supplier Bill' | 'Bank / Ledger Entry';
    fileName: string;
    net: number;
    vat: number;
    total: number;
    status: string;
  }>;
  allowancesSummary?: {
    wfhAnnualClaim: number;
    wfhMethod: string;
    wfhTotalHours: number;
    mileageTotalMiles: number;
    mileageTotalClaim: number;
  };
  cashReconciliation?: {
    tradingInflows: number;
    ownerCapitalIntroduced: number;
    allowableOutflows: number;
    ownerDrawings: number;
    closingBankBalance: number;
  };
}
