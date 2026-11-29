import { NominalAccount, EntityId } from '@/lib/types/accounting';

export const LEGACY_WEALTH_ACCOUNTS: NominalAccount[] = [
  // 1000 - 1999: Fixed Assets
  {
    code: '1000',
    name: 'Freehold Investment Properties',
    classification: 'FixedAsset',
    defaultTaxType: 'NONE',
    description: 'Historical acquisition cost of freehold residential SPV property portfolio',
    balance: 785000.0,
    isSystem: true,
  },
  {
    code: '1010',
    name: 'Capital Enhancements & Additions',
    classification: 'FixedAsset',
    defaultTaxType: 'NONE',
    description: 'Structural renovations and extensions increasing CGT allowable base cost',
    balance: 42500.0,
  },
  {
    code: '1200',
    name: 'Fixtures, Fittings & Appliances',
    classification: 'FixedAsset',
    defaultTaxType: 'NONE',
    description: 'Capital allowances qualifying plant and furnishings',
    balance: 8500.0,
  },

  // 2000 - 2999: Current Assets
  {
    code: '2000',
    name: 'Barclays Business Current Account',
    classification: 'CurrentAsset',
    defaultTaxType: 'NONE',
    description: 'Primary operating account for rental collections and utility debits',
    balance: 34820.5,
    isSystem: true,
  },
  {
    code: '2010',
    name: 'Maintenance & Sinking Reserve',
    classification: 'CurrentAsset',
    defaultTaxType: 'NONE',
    description: 'Capital reserve account for major boiler and structural maintenance',
    balance: 15000.0,
  },
  {
    code: '2100',
    name: 'Tenant Rent Receivables',
    classification: 'CurrentAsset',
    defaultTaxType: 'EXEMPTOUTPUT',
    description: 'Unpaid contractual rental arrears from active tenancies',
    balance: 0.0,
    isSystem: true,
  },

  // 3000 - 3999: Liabilities
  {
    code: '3000',
    name: 'Trade Creditors (Accounts Payable)',
    classification: 'CurrentLiability',
    defaultTaxType: 'NONE',
    description: 'Outstanding supplier bills for contractors and maintenance',
    balance: 1420.0,
    isSystem: true,
  },
  {
    code: '3100',
    name: 'Commercial SPV Mortgages Payable',
    classification: 'LongTermLiability',
    defaultTaxType: 'NONE',
    description: 'Outstanding principal on commercial buy-to-let mortgage facilities',
    balance: 512000.0,
    isSystem: true,
  },
  {
    code: '3200',
    name: 'Director Loan Account (Sukhpreet Kaur)',
    classification: 'CurrentLiability',
    defaultTaxType: 'NONE',
    description: 'Director capital introduced for deposits and legal fees; repayable tax-free',
    balance: 185000.0,
    isSystem: true,
  },
  {
    code: '3300',
    name: 'Corporation Tax Liability (Accrued)',
    classification: 'CurrentLiability',
    defaultTaxType: 'NONE',
    description: 'HMRC CT600 corporate tax provisions',
    balance: 6840.0,
    isSystem: true,
  },

  // 4000 - 4999: Equity
  {
    code: '4000',
    name: 'Called-up Share Capital',
    classification: 'Equity',
    defaultTaxType: 'NONE',
    description: '100 Ordinary £1 Shares issued to Sukhpreet Kaur',
    balance: 100.0,
    isSystem: true,
  },
  {
    code: '4100',
    name: 'Retained Earnings & Reserves',
    classification: 'Equity',
    defaultTaxType: 'NONE',
    description: 'Cumulative post-tax rental profits retained within the SPV',
    balance: 176960.5,
    isSystem: true,
  },

  // 5000 - 5999: Revenue
  {
    code: '5000',
    name: 'Residential Property Rental Turnover',
    classification: 'Revenue',
    defaultTaxType: 'EXEMPTOUTPUT',
    description: 'Gross monthly rental income from AST residential portfolio',
    balance: 58800.0,
    isSystem: true,
  },

  // 7000 - 8999: Operating Expenses
  {
    code: '7010',
    name: 'SPV Mortgage Loan Interest (Section 24)',
    classification: 'OperatingExpense',
    defaultTaxType: 'NONE',
    description: '100% allowable corporate finance expense under UK SPV rules',
    balance: 23400.0,
    isSystem: true,
  },
  {
    code: '7020',
    name: 'Property Maintenance & Gas Safety',
    classification: 'OperatingExpense',
    defaultTaxType: 'INPUT2',
    description: 'Like-for-like repairs, CP12 certs, EICR electrical testing',
    balance: 3840.0,
  },
  {
    code: '7030',
    name: 'Letting Agency & Management Fees',
    classification: 'OperatingExpense',
    defaultTaxType: 'INPUT2',
    description: 'Monthly tenant management and rent collection commission',
    balance: 4700.0,
  },
  {
    code: '7040',
    name: 'Landlord Buildings & Liability Insurance',
    classification: 'OperatingExpense',
    defaultTaxType: 'EXEMPTEXPENSES',
    description: 'Comprehensive property portfolio and liability cover',
    balance: 1680.0,
  },
  {
    code: '7050',
    name: 'Accountancy, Legal & Compliance Fees',
    classification: 'OperatingExpense',
    defaultTaxType: 'INPUT2',
    description: 'Annual statutory accounts prep, CT600 filing, and legal advisory',
    balance: 2200.0,
  },
];

export const MERCIAN_AUTOMATION_ACCOUNTS: NominalAccount[] = [
  // 1000 - 1999: Fixed Assets
  {
    code: '1050',
    name: 'Computing Hardware & Neural Servers',
    classification: 'FixedAsset',
    defaultTaxType: 'INPUT2',
    description: 'High-performance engineering workstations and edge nodes',
    balance: 14500.0,
  },

  // 2000 - 2999: Current Assets
  {
    code: '2000',
    name: 'Barclays Business Operating Account',
    classification: 'CurrentAsset',
    defaultTaxType: 'NONE',
    description: 'Primary trading current account for commercial client receipts',
    balance: 48920.0,
    isSystem: true,
  },
  {
    code: '2010',
    name: 'Stripe Settlement & Escrow Clearing',
    classification: 'CurrentAsset',
    defaultTaxType: 'NONE',
    description: 'In-transit client card payments and retainer settlements',
    balance: 8400.0,
  },
  {
    code: '2020',
    name: 'Corporation Tax & VAT Reserve',
    classification: 'CurrentAsset',
    defaultTaxType: 'NONE',
    description: 'Ring-fenced tax treasury for HMRC quarterly and annual liabilities',
    balance: 22500.0,
  },
  {
    code: '2100',
    name: 'Trade Debtors (Accounts Receivable)',
    classification: 'CurrentAsset',
    defaultTaxType: 'OUTPUT2',
    description: 'Issued client invoices awaiting settlement (Net 14/30)',
    balance: 12500.0,
    isSystem: true,
  },

  // 3000 - 3999: Liabilities
  {
    code: '3000',
    name: 'Trade Creditors (Accounts Payable)',
    classification: 'CurrentLiability',
    defaultTaxType: 'NONE',
    description: 'Unpaid vendor invoices for software, cloud, and contractors',
    balance: 3100.0,
    isSystem: true,
  },
  {
    code: '3100',
    name: 'HMRC VAT Liability Account',
    classification: 'CurrentLiability',
    defaultTaxType: 'NONE',
    description: 'Net VAT collected on sales minus VAT reclaimed on expenses',
    balance: 4320.0,
    isSystem: true,
  },
  {
    code: '3200',
    name: 'Director Loan Account (DLA)',
    classification: 'CurrentLiability',
    defaultTaxType: 'NONE',
    description: 'Director funds injected or business expenses settled personally',
    balance: 24000.0,
    isSystem: true,
  },
  {
    code: '3300',
    name: 'Corporation Tax Accrual (CT600)',
    classification: 'CurrentLiability',
    defaultTaxType: 'NONE',
    description: 'Estimated trading profit corporation tax liability',
    balance: 12400.0,
    isSystem: true,
  },

  // 4000 - 4999: Equity
  {
    code: '4000',
    name: 'Called-up Share Capital',
    classification: 'Equity',
    defaultTaxType: 'NONE',
    description: '100 Ordinary £1 Shares issued',
    balance: 100.0,
    isSystem: true,
  },
  {
    code: '4100',
    name: 'Retained Earnings & Reserves',
    classification: 'Equity',
    defaultTaxType: 'NONE',
    description: 'Accumulated trading profits after corporation tax',
    balance: 62900.0,
    isSystem: true,
  },

  // 5000 - 5999: Revenue
  {
    code: '5000',
    name: 'Workflow Automation Retainers',
    classification: 'Revenue',
    defaultTaxType: 'OUTPUT2',
    description: 'Recurring monthly commercial retainers for automated operations',
    balance: 84000.0,
    isSystem: true,
  },
  {
    code: '5010',
    name: 'Custom AI Architecture & Build Projects',
    classification: 'Revenue',
    defaultTaxType: 'OUTPUT2',
    description: 'Fixed-milestone build contracts for enterprise workflow systems',
    balance: 55000.0,
    isSystem: true,
  },

  // 6000 - 6999: Cost of Sales
  {
    code: '6000',
    name: 'Subcontractors & Specialist Engineering',
    classification: 'CostOfSales',
    defaultTaxType: 'INPUT2',
    description: 'Specialist developer and contractor development costs',
    balance: 18400.0,
  },
  {
    code: '6010',
    name: 'Stripe & Banking Merchant Processing Fees',
    classification: 'CostOfSales',
    defaultTaxType: 'EXEMPTEXPENSES',
    description: 'Merchant interchange and gateway settlement fees',
    balance: 1820.0,
  },

  // 7000 - 8999: Operating Expenses
  {
    code: '7010',
    name: 'AI Model API Consumption (OpenAI, Anthropic)',
    classification: 'OperatingExpense',
    defaultTaxType: 'INPUT2',
    description: 'Token consumption costs for automated client intelligence pipelines',
    balance: 6420.0,
  },
  {
    code: '7020',
    name: 'Cloud Infrastructure & Edge Hosting (AWS, Vercel)',
    classification: 'OperatingExpense',
    defaultTaxType: 'INPUT2',
    description: 'High-availability VPC databases, servers, and serverless compute',
    balance: 4150.0,
  },
  {
    code: '7030',
    name: 'Software Tooling & Subscriptions',
    classification: 'OperatingExpense',
    defaultTaxType: 'INPUT2',
    description: 'GitHub, Linear, Figma, and productivity stack licenses',
    balance: 2100.0,
  },
  {
    code: '7040',
    name: 'Statutory Accountancy & Legal Fees',
    classification: 'OperatingExpense',
    defaultTaxType: 'INPUT2',
    description: 'Annual corporate accounts and tax compliance preparation',
    balance: 2400.0,
  },
];

export function getChartOfAccounts(entityId: EntityId): NominalAccount[] {
  return entityId === 'legacy_wealth' ? LEGACY_WEALTH_ACCOUNTS : MERCIAN_AUTOMATION_ACCOUNTS;
}
