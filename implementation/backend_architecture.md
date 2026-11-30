# Mercian Wealth Accounting OS · Dual-Entity Institutional Backend Architecture

## Executive Summary & Mission
Mercian Wealth Accounting OS is an institutional-grade, multi-entity UK accounting and statutory ledger platform built specifically to solve two distinct operational and regulatory mandates:
1. **Property SPV (`legacy_wealth` — Sukhpreet Kaur Legacy Wealth Limited)**:
   - Asset-holding company focusing on residential/commercial property portfolios.
   - Primary Banking: **Tide Banking**.
   - Regulatory Demands: Section 24 Mortgage Interest Relief (100% allowable deduction for corporate SPVs vs. individual restriction), Rental rolls, Tenancy deposits (TDS/DPS compliance), Tenant arrears tracking, Property repairs & maintenance (revenue) vs. capital improvements (balance sheet additions), Gas Safety & EPC statutory tracking, CT600 Corporation Tax.
2. **AI Automation Agency (`mercian_automation` — Mercian Wealth Automation)**:
   - Operating company focusing on autonomous workflow engineering and AI systems infrastructure.
   - Primary Banking: **Starling Bank**.
   - Regulatory Demands: B2B client retainer invoicing with 20% Standard UK VAT, compute/API infrastructure expenses (OpenAI, Anthropic, AWS/Vercel, Supabase), software engineering subcontractor fees, Quarterly VAT returns (Boxes 1–9 MTD compliance), Corporation Tax CT600 provisions, R&D tax relief documentation.

---

## 1. System Architecture & Dual-Entity Domain Model

```mermaid
flowchart TD
    subgraph Client Layer
        A[Director Authentication Gateway] --> B[Dual-Entity Context Switcher]
        B --> C1[Property SPV Console\nlegacy_wealth]
        B --> C2[AI Automation Console\nmercian_automation]
    end

    subgraph Ingestion & Processing Agent
        D1[Bank CSV / PDF Upload\nTide, Starling, Barclays] --> E[Autonomous Ingestion Agent]
        D2[Receipts, Bills & Invoices] --> E
        E --> F[Factual Data Extraction & OCR Engine]
        F --> G[Taxonomy Rule Engine & ML Nominal Classifier]
        G --> H[Live Interactive Spreadsheet Grid]
    end

    subgraph Ledger Engine
        H -->|Director Approval| I[Double-Entry Core Engine]
        I --> J1[General Ledger\nFRS 102 / 105]
        I --> J2[Trial Balance\nDr = Cr Zero Variance]
        I --> J3[P&L and Balance Sheet]
    end

    subgraph Compliance & Output
        J1 & J2 & J3 --> K1[Interactive Analytics & Bklit Charts]
        J1 & J2 & J3 --> K2[Accountant Verification Pack\nMulti-Page Vector PDF]
        J1 & J2 & J3 --> K3[HMRC CT600 & MTD VAT Payload]
    end

    C1 --> D1
    C2 --> D1
```

---

## 2. Entity-Specific Accounting Taxonomy & Ledger Rules

### A. Sukhpreet Kaur Legacy Wealth Limited (SPV Property)
- **Primary Bank**: **Tide Banking** (Sort Code: 04-06-05, Business Current Account).
- **Secondary Accounts**: Property Maintenance Sinking Reserve, Tenancy Deposit Custodial Account.
- **Statutory Rules**:
  - **Rental Income (Nominal 4000)**: Exempt from VAT (`EXEMPTOUTPUT`). Recorded monthly per property asset.
  - **Mortgage Interest (Nominal 8000)**: 100% corporation tax deductible under UK corporation tax rules for corporate bodies holding land, exempt from Section 24 restrictions that affect individual landlords.
  - **Maintenance & Repairs (Nominal 7200)**: Allowable revenue expenditure.
  - **Capital Additions (Nominal 1100)**: Added to property acquisition cost on balance sheet (reduces future Capital Gains / Corporation Tax on disposal).
  - **Tenant Deposits**: Recorded as Current Liability (Nominal 2100) until returned or retained for damages.

### B. Mercian Wealth Automation (AI Automation Agency)
- **Primary Bank**: **Starling Bank** (Sort Code: 60-83-71, Business Current Account).
- **Secondary Accounts**: Corporation Tax & VAT Treasury Reserve, Stripe Payments Clearing Account.
- **Statutory Rules**:
  - **Client Retainers & Custom Software (Nominal 4000 / 4010)**: Standard 20% VAT (`OUTPUT2`).
  - **API Tokens & Cloud Compute (Nominal 7010)**: OpenAI, Anthropic, AWS, Vercel, Supabase. Standard 20% VAT reverse charge or recoverable input VAT (`INPUT2`).
  - **Subcontractor Engineering (Nominal 7020)**: Developer contractors, verified outside IR35 or gross invoices.
  - **Quarterly VAT 9-Box Return**: Real-time aggregation of Box 1 (Sales VAT), Box 4 (Purchases VAT), Box 5 (Net Payable to HMRC).

---

## 3. Automated Ingestion Agent & "Spreadsheet Grid" Dashboard

### Core Capabilities:
1. **Multi-Format Dropzone**:
   - Supports CSV, TXT bank statements (Tide, Starling, Barclays, Monzo, Revolut, HSBC, NatWest, Lloyds).
   - Supports PDF and scanned invoice/receipt images.
2. **Autonomous Statement & Receipt Extraction Agent**:
   - Recognizes statement dialect (Tide CSV format, Starling CSV export, Barclays standard).
   - Extracts: Date (`YYYY-MM-DD`), Payee/Payer, Reference, Transaction Type (Inflow/Outflow), Net Amount, Inferred VAT, Inferred Nominal Account.
   - Assigns a Confidence Score (0.00 – 1.00) and rationale (e.g., *"Matched 'OpenAI API' to 7010 Cloud Software & API Tokens with 98% confidence"*).
3. **Interactive Spreadsheet Ledger Grid**:
   - Rendered with high-density keyboard-friendly spreadsheet layout.
   - Editable cells: Date, Description, Amount, Category dropdown, Tax Type dropdown, Status badge.
   - Batch operations: Select all, Bulk Categorize, Bulk Commit to Double-Entry Ledger.
   - Real-time recalculation: Immediately upon editing or committing rows, updates Total Cash, Net Profit Before Tax, Estimated CT600, and VAT Liability without page reloads.

---

## 4. UK Banking Selector & Multi-Account Architecture

Every UK business owner requires access to verified UK Clearing Banks. We provide instant profiles and configuration for:
1. **Tide Banking** (`tide`) — Default for `legacy_wealth`. ClearBiz / PrePay Solutions clearing.
2. **Starling Bank** (`starling`) — Default for `mercian_automation`. Direct Bank of England settlement.
3. **Barclays Bank UK Plc** (`barclays`) — High street clearing.
4. **Monzo Business** (`monzo`) — Modern mobile UK business account.
5. **Revolut Business** (`revolut`) — Multi-currency UK IBAN.
6. **HSBC UK** (`hsbc`) — Commercial enterprise banking.
7. **NatWest / RBS** (`natwest`) — Commercial accounts.
8. **Lloyds Bank** (`lloyds`) — SME banking.
9. **Santander UK** (`santander`) — Business current accounts.
10. **Metro Bank** (`metro`) — Walk-in branch commercial banking.

Directors can add custom accounts, define sort codes, account numbers, and set account roles (Operating Current, Tax Reserve, Escrow, Sinking Reserve).

---

## 5. Statutory Year-End Accountant Verification Pack (PDF Engine)

Designed specifically for submission to UK Chartered Accountants (ICAEW / ACCA):
- **Page 1: Executive Practice Summary & Entity Certification**
  - Registered Legal Name, Company Registration Number, Registered Office, Incorporation Date, Accounting Period.
  - Officer certification signature lines.
- **Page 2: FRS 102 Section 1A / FRS 105 Income Statement (P&L)**
  - Turnover, Cost of Sales, Gross Profit, Administrative Expenses, Net Profit Before Taxation.
- **Page 3: Statutory Balance Sheet (Statement of Financial Position)**
  - Fixed Assets, Current Assets (Bank, Debtors), Current Liabilities (Creditors, VAT, CT600), Net Current Assets, Total Assets Less Current Liabilities, Equity (Share Capital, Retained Earnings).
- **Page 4: Entity-Specific Tax Schedule**
  - **For Property SPV**: Detailed Section 24 Mortgage Interest schedule, portfolio rental yields, AST deposit scheme audit, repairs vs. capital additions breakdown.
  - **For AI Automation**: Quarterly VAT reconciliation (Boxes 1–9) and Qualifying R&D software expenditure summary.
- **Page 5: General Ledger Transaction Audit Trail & Journal Verification**
  - Mathematical proof: Debits equal Credits with 0.00 variance.
  - Timestamped audit log with document references.

---

## 6. Zero-Cost Ecosystem & Free Integration Roadmap

All core capabilities are built 100% locally with zero subscription costs:
- **Client-Side Document Parsing & OCR**: Built using pure TypeScript regex and pattern recognition engines with support for client-side open-source WASM engines (Tesseract.js / pdfjs-dist), completely avoiding OpenAI/Anthropic paid API calls for routine document parsing.
- **Open Banking Free Tier**: TrueLayer or GoCardless Bank Account Data (formerly Nordigen) provides 100% free AIS (Account Information Services) API access to 2,400+ European & UK banks without monthly subscription fees.
- **Vector PDF Generation**: Powered by jsPDF and jsPDF-AutoTable with zero external cloud dependencies.
- **Database & Auth**: Supabase Free Tier (500MB database, 50,000 monthly active users, unlimited API requests).
