# Sukhpreet Kaur Legacy Wealth Limited — Accountant Handover Vault

| Field | Detail |
|---|---|
| **Legal Name** | SUKHPREET KAUR LEGACY WEALTH LIMITED |
| **Company Number** | `15984210` |
| **Entity Type** | UK Property Investment SPV (Special Purpose Vehicle) |
| **Primary Director** | Sukhpreet Kaur |
| **Incorporation Date** | 24 September 2024 |
| **Financial Year End** | March (FRS 105 Micro-Entity / FRS 102 Section 1A) |
| **VAT Status** | Non-VAT Registered (Exempt Residential Lettings) |

> **Privacy & Deployment Protection:**  
> All documents you copy into these subfolders are automatically excluded from **Git** (`.gitignore`) and **Vercel deployments** (`.vercelignore`), so sensitive bank statements, mortgage certificates, and tax records remain strictly local and are never published to the web.

---

## Recommended File Naming Convention

Use consistent filenames so your accountant can reconcile directly against the ledger:

```
YYYY-MM-DD_<PropertyOrVendor>_<ShortDescription>_<AmountGBP>.pdf
```

Example: `2025-03-31_Barclays_BusinessCurrentAccount_Statement.pdf`

---

## Folder Structure & Accountant Checklist

### `01-company-statutory/`
*Mapped Nominal Codes: `4000` (Called-up Share Capital), `4100` (Retained Earnings)*
- [ ] Certificate of Incorporation (Companies House)
- [ ] Memorandum & Articles of Association
- [ ] Share Certificates (100 Ordinary £1 Shares)
- [ ] Confirmation Statements (`CS01`)
- [ ] Companies House WebFiling Authentication Code (if sharing securely)
- [ ] Prior-year Statutory Accounts & Trial Balance (if applicable)

### `02-bank-statements/`
*Mapped Nominal Codes: `2000` (Business Current Account), `2010` (Maintenance & Sinking Reserve)*
- [ ] Full 12 months of business bank statements (PDF **and** CSV exports)
- [ ] Year-end closing bank balance confirmation (matching FYE date)
- [ ] Any reserve / savings account statements

### `03-property-purchases-and-capital-costs/`
*Mapped Nominal Codes: `1000` (Freehold Investment Properties), `1010` (Capital Enhancements & Additions), `1200` (Fixtures, Fittings & Appliances)*
- [ ] Solicitor Completion Statements for every property purchase
- [ ] SDLT5 Stamp Duty Land Tax certificates & payment proofs
- [ ] Land Registry Title Deeds (TR1 / Official Copy of Register)
- [ ] Conveyancing / purchase legal fee invoices & valuation survey invoices
- [ ] Invoices for **capital improvements** (extensions, structural refurbishments, loft conversions, first-time appliance/white-goods installations) — *increases CGT base cost*

### `04-mortgages-and-finance/`
*Mapped Nominal Codes: `3100` (Commercial SPV Mortgages Payable), `7010` (SPV Mortgage Loan Interest — 100% Section 24 Allowable)*
- [ ] Mortgage Offer letters & facility agreements
- [ ] Annual Mortgage Interest & Closing Principal Balance Certificates (required for full corporate interest deduction & balance sheet liability)
- [ ] Mortgage broker fees & lender arrangement/product fee statements

### `05-rental-income-and-tenancies/`
*Mapped Nominal Codes: `5000` (Residential Property Rental Turnover), `2100` (Tenant Rent Receivables), `7030` (Letting Agency & Management Fees)*
- [ ] Signed Assured Shorthold Tenancy (AST) agreements for each property
- [ ] Monthly Letting Agent Statements (showing gross rent, management commission, and net remittance)
- [ ] Tenancy Deposit Protection Certificates (DPS / TDS / MyDeposits)
- [ ] Rent roll schedule & any year-end rent arrears / prepayments summary

### `06-repairs-and-maintenance/`
*Mapped Nominal Codes: `7020` (Property Maintenance & Gas Safety)*
- [ ] Like-for-like repair invoices & contractor receipts (plumbing, electrical, decorating between tenancies, boiler servicing)
- [ ] Annual Gas Safety Certificates (CP12)
- [ ] Electrical Installation Condition Reports (EICR) & Energy Performance Certificates (EPC)

### `07-directors-loan-account-dla/`
*Mapped Nominal Codes: `3200` (Director Loan Account — Sukhpreet Kaur)*
- [ ] Bank transfer proofs showing personal funds injected by Sukhpreet Kaur into the SPV (property deposits, SDLT, legal fees, refurbishments)
- [ ] Receipts for any company expenses paid personally by the director
- [ ] Records of any DLA repayments made back to the director (tax-free repayment of credit balance)
- [ ] Board minutes / dividend vouchers (if any dividends were declared)

### `08-insurance-and-utilities/`
*Mapped Nominal Codes: `7040` (Landlord Buildings & Liability Insurance)*
- [ ] Landlord Buildings, Contents & Public Liability Insurance policy schedules and payment receipts
- [ ] Void-period utility bills (gas, electric, water) and Council Tax bills paid by the SPV
- [ ] Ground rent & service charge demands (for any leasehold units)

### `09-professional-and-admin-fees/`
*Mapped Nominal Codes: `7050` (Accountancy, Legal & Compliance Fees)*
- [ ] Accountancy & bookkeeping invoices
- [ ] Legal advisory, eviction/section notices, or licensing fees (e.g., selective/HMO landlord licence)
- [ ] Companies House filing fees, ICO registration fee, property software subscriptions, and bank charges

### `10-hmrc-and-tax-filings/`
*Mapped Nominal Codes: `3300` (Corporation Tax Liability — Accrued)*
- [ ] HMRC Corporation Tax UTR letter (CT41G)
- [ ] Prior CT600 returns & tax computations
- [ ] HMRC Corporation Tax payment confirmations & correspondence
- [ ] Any PAYE / payroll records (if director salary is later introduced)
