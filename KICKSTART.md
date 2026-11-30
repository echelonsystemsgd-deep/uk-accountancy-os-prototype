# Mercian Wealth Accounting OS | Master Architecture & Implementation Plan

> **System Designation:** Mercian Wealth Accounting (`accounting.mercianwealth.com`)  
> **Brand Ecosystem:** Sister platform to **Mercian Wealth** (`mercianwealth.com`)  
> **Target Audience:** Sovereign Internal Practice OS & Multi-Client Accounting Hub  
> **Initial Launch Clients:**  
> 1. **Sukhpreet Kaur Legacy Wealth Limited** (Company No: `15984210` - UK Property Investment SPV)  
> 2. **Mercian Wealth Automation** (Active Commercial Technology & Automation Agency)  
> **Standard:** FRS 102 Section 1A / FRS 105 (Micro-entities), HMRC Making Tax Digital (MTD), UK CT600 Corporation Tax  
> **Status:** Active Production Build

---

## 1. Executive Vision & Competitive Differentiation

Most accounting platforms (QuickBooks, Xero, FreeAgent) suffer from three critical flaws for high-performance UK business operators:
1. **Generic Single-Company Silos:** Switching between multiple operating entities requires clumsy multi-tab logouts or paying expensive separate monthly software "rent".
2. **Missing Specialist UK Property Logic:** Generic software fails to handle Section 24 corporate mortgage relief, Capital Enhancement vs Revenue Repair apportionment, Tenant deposit scheme escrow, and portfolio-level yield calculations without manual spreadsheets.
3. **Bloated, Cluttered Interfaces:** Sluggish loading times (>2 seconds), endless whitespace, and fragile mobile layouts that break when reviewing ledgers on a smartphone.

### The Mercian Wealth Accounting Solution:
- **Direct Code Ownership:** Zero monthly SaaS rent, self-hosted on your dedicated cloud infrastructure.
- **Sub-300ms High-Density UI:** High information density, tabular monospace figures (`font-mono tracking-tight tabular-nums`), dark obsidian palette (`#080e0b`), emerald accents (`#10b981`), and zero hydration lag.
- **Instant Dual-Entity Switcher:** Real-time client context switching between **Sukhpreet Kaur Legacy Wealth Limited** (SPV Property) and **Mercian Wealth Automation** (Trading Agency) with zero page reloads.
- **Full Double-Entry Integrity:** Every invoice, bill, bank transaction, and manual journal updates a balanced general ledger:
  $$\sum \text{Debits} = \sum \text{Credits}$$
- **Native Mobile Ergonomics:** Pinned mobile navigation dock, swipeable statement drawers, touch-optimized reconciliation cards, and full smartphone responsiveness.

---

## 2. Client Business Profiles & Ledger Rules

```
                             GLOBAL ENTITY CONSOLE
                       ┌────────────────┴────────────────┐
                       ▼                                 ▼
   ┌────────────────────────────────────────┐ ┌────────────────────────────────────────┐
   │ SUKHPREET KAUR LEGACY WEALTH LTD       │ │ MERCIAN WEALTH AUTOMATION              │
   │ Co. Reg: 15984210                      │ │ Trading Entity                         │
   ├────────────────────────────────────────┤ ├────────────────────────────────────────┤
   │ Profile: Property SPV / Investment     │ │ Profile: Tech, SaaS & Automation Agency│
   │ Standard: FRS 105 Micro-Entity         │ │ Standard: FRS 102 Section 1A Small Co. │
   │ Base Currency: GBP (£)                 │ │ Base Currency: GBP (£)                 │
   │ VAT: Exempt / Non-VAT Property Lettings│ │ VAT: 20% Standard Rate (MTD Box 1-9)   │
   │ Core Ledgers:                          │ │ Core Ledgers:                          │
   │ • 1000: Freehold Investment Properties │ │ • 1050: Computer & Hardware Assets     │
   │ • 2100: Tenant Rent Receivables        │ │ • 2000: Trade Debtors (AR)             │
   │ • 3200: Director Loan Account (DLA)    │ │ • 3200: Director Loan Account (DLA)    │
   │ • 5000: Residential Rental Income      │ │ • 5000: Automation Retainers (Sales)   │
   │ • 7010: S24 Corporate Mortgage Interest│ │ • 6000: Subcontractor Costs (COS)      │
   │ • 7020: Day-to-Day Property Repairs    │ │ • 7020: Software Subscriptions & APIs  │
   │ • 1200: Capital Additions (CGT Base)   │ │ • 7030: Cloud Infrastructure (Hosting) │
   └────────────────────────────────────────┘ └────────────────────────────────────────┘
```

### Business 1: Sukhpreet Kaur Legacy Wealth Limited
- **Company Number:** `15984210`
- **Entity Type:** Special Purpose Vehicle (SPV) / Property Holding Ltd.
- **Statutory Accounting Rules:**
  - **Section 24 Mortgage Relief:** 100% allowable corporate finance expense. Unlike individual landlords, corporate SPVs deduct mortgage interest directly from gross rental turnover before computing corporation tax.
  - **Capital vs. Revenue Apportionment:** 
    - *Revenue Maintenance (Box 155 deductible):* Like-for-like repairs, gas safety CP12 certs, boiler servicing, tenant changeover painting.
    - *Capital Improvements (Balance sheet asset additions):* Structural renovations, extensions, loft conversions, first-time appliance installations. Adds to capital cost base to reduce CGT/Corporation tax upon eventual property disposal.
  - **Director's Loan Account (DLA):** Injections for property deposits, stamp duty (SDLT), and refurbishments tracked as director equity loans, repayable tax-free without income tax liability.
  - **Tenant Rent Roll:** Property-by-property ledger tracking monthly rental collections, deposit scheme references (DPS/TDS), AST dates, and rent arrears.

### Business 2: Mercian Wealth Automation
- **Entity Type:** Commercial Automation, AI, and Software Engineering Agency.
- **Statutory Accounting Rules:**
  - **Sales Ledger (AR):** Professional client invoicing with custom payment terms (Net 14 / Net 30), automatic VAT calculations (20%), and client-side vector A4 PDF generation.
  - **Cost of Sales & Tech Stack Expenses:** Tracking AI token usage (OpenAI, Anthropic), dedicated cloud hosting (AWS, Vercel, Supabase), software licenses, and freelance contractors.
  - **Making Tax Digital (MTD) VAT:** Full calculation of Box 1 (VAT due on sales), Box 4 (VAT reclaimed on purchases), Box 5 (Net VAT payable to HMRC).
  - **Corporation Tax (CT600) Accrual:** Automatic tax provisioning (19% small profits rate up to £50k profit, with progressive marginal relief up to 25%).

---

## 3. Double-Entry General Ledger Core Engine

The software is engineered on strict double-entry ledger mechanics:

```
Nominal Code Series:
1000 - 1999: Fixed Assets (Freehold Properties, IT Equipment)
2000 - 2999: Current Assets (Bank Current, Tax Reserve, Trade Debtors, Prepayments)
3000 - 3999: Current Liabilities (Trade Creditors, VAT Liability, CT600 Accrual)
4000 - 4999: Equity & Director Accounts (Share Capital, Retained Earnings, DLA)
5000 - 5999: Revenue / Turnover (Rent Received, Automation Retainers, Consulting)
6000 - 6999: Cost of Sales (Subcontractors, Dedicated Project Servers)
7000 - 8999: Operating Expenses (SaaS, Repairs, Insurance, Accountancy, Travel)
```

### Balancing Guarantee:
For every transaction created in the OS (Invoice, Bill, Bank Transfer, or Adjustment):
$$\Delta \text{Assets} = \Delta \text{Liabilities} + \Delta \text{Equity}$$
The client-side journal engine refuses to post any entry where Debits do not equal Credits to the exact penny.

---

## 4. System Architecture & Directory Tree

```text
app/
├── (auth)/
│   ├── login/page.tsx               # Institutional Mercian Wealth login
│   └── reset-password/page.tsx
├── (os)/
│   ├── layout.tsx                   # OS Shell: Topbar, Entity Switcher, Mobile Bottom Dock
│   ├── dashboard/page.tsx           # Multi-entity cockpit (P&L, Cashflow, Runway, Alerts)
│   ├── banking/page.tsx             # Multi-account feeds & 2-way bank reconciliation
│   ├── sales/page.tsx               # Invoicing studio, Credit notes, AR Aging & PDF engine
│   ├── expenses/page.tsx            # Supplier bills, receipt upload, OCR extraction & AP Aging
│   ├── ledger/page.tsx              # UK Chart of Accounts & General Journal entry builder
│   ├── dla/page.tsx                 # Director's Loan Account running balance & S455 monitor
│   ├── properties/page.tsx          # Dedicated Property Portfolio & Rent Roll (Legacy Wealth)
│   ├── reporting/
│   │   ├── page.tsx                 # Financial statements hub
│   │   ├── profit-and-loss/page.tsx # Live Income Statement with period comparisons
│   │   ├── balance-sheet/page.tsx   # Statement of Financial Position
│   │   └── trial-balance/page.tsx   # Debits/Credits audit sheet for statutory accountants
│   └── tax/page.tsx                 # UK CT600 Corporation Tax & MTD VAT (Box 1-9) Engine
components/
├── accounting/
│   ├── EntitySwitcher.tsx           # Instant client context switcher
│   ├── QuickActionBar.tsx           # Rapid keyboard-driven transaction launcher (Cmd+K)
│   ├── ReconciliationTable.tsx      # Bank feed matching against invoices and nominal codes
│   ├── InvoiceBuilderModal.tsx      # Vector invoice generator with UK VAT rates
│   ├── BillUploadModal.tsx          # Receipt dropzone with auto-categorization
│   ├── JournalEntryModal.tsx        # Double-entry debit/credit journal builder
│   ├── PropertyRentRoll.tsx         # AST tenancy matrix & arrears tracker
│   └── DLAStatementCard.tsx         # Real-time director equity and drawings audit
├── mobile/
│   ├── MobileBottomDock.tsx         # Pinned smartphone navigation dock
│   └── MobileSlideMenu.tsx          # Full-height mobile sliding drawer
└── shared/
    ├── Header.tsx                   # Institutional header with live status badges
    ├── Sidebar.tsx                  # Collapsible desktop sidebar
    └── ToastContainer.tsx           # Transaction success & validation alerts
lib/
├── accounting/
│   ├── chartOfAccounts.ts           # Standard nominal code definitions for both entities
│   ├── doubleEntryEngine.ts         # Journal validator and general ledger calculator
│   ├── taxEngine.ts                 # UK CT600 (19%-25%) & MTD VAT logic
│   └── pdfEngine.ts                 # Vector A4 PDF invoice and statement exporter
├── store.tsx                        # Reactive multi-entity state provider
└── types/
    └── accounting.ts                # TypeScript interfaces (100% type-safe, 0 errors)
```

---

## 5. Mobile-First Ergonomics & Responsiveness

To ensure the software operates flawlessly on mobile devices (e.g. reviewing rent collections or approving supplier bills on an iPhone):
1. **Pinned Bottom Dock:** Smartphone viewports display a persistent 5-button thumb navigation dock (`Dashboard`, `Banking`, `Invoices`, `Bills`, `More`).
2. **Horizontal Scroll Table Containers:** Financial tables wrapped in responsive overflow containers with fixed left columns for descriptions and sticky right columns for amounts.
3. **Touch-Optimized Form Controls:** Numeric input fields configured with `inputMode="decimal"` and large hit targets ($\ge 44\text{px}$) to prevent accidental taps.
4. **Adaptive Modals:** Modals render as full-screen sliding sheets on screens $< 768\text{px}$, transitioning to centered tactile parchment cards on desktop monitors.

---

## 6. Execution Roadmap

- **Phase 1: Foundation Clean-up & Core Typing**
  - Delete legacy KPTC files and routes.
  - Implement strict TypeScript contracts in `lib/types/accounting.ts`.
  - Configure multi-entity reactive store in `lib/store.tsx`.
- **Phase 2: Master UI Shell & Mobile Dock**
  - Build institutional Mercian Wealth Topbar, Sidebar, and Mobile Bottom Dock.
  - Implement active `EntitySwitcher` with instant client switching between `Sukhpreet Kaur Legacy Wealth Ltd` and `Mercian Wealth Automation`.
- **Phase 3: Core Accounting Engines**
  - Double-entry ledger engine (`lib/accounting/doubleEntryEngine.ts`).
  - UK Tax Engine with CT600 bracket calculation and MTD VAT Box 1-9 (`lib/accounting/taxEngine.ts`).
  - Vector PDF invoice generator (`lib/accounting/pdfEngine.ts`).
- **Phase 4: Operational Feature Screens**
  - Interactive Dashboard, Bank Reconciliation, Sales Invoicing, Supplier Bills, General Ledger, DLA Manager, Property Hub, Statutory Reports, and Tax Center.
- **Phase 5: Verification & Browser Testing**
  - Run comprehensive type checks (`npm run build`).
  - Test browser interactions, mobile views, and document generation to verify 0 errors.

---

## 7. CerboSolutions & Mercian Wealth Craft Standards (De-Vibecoding)

To eliminate generic AI tropes ("vibecoded slop") and elevate Mercian Wealth Accounting to bespoke institutional status:
1. **Typography & Brand Architecture:**
   - **Display / Brand:** `Cinzel` (variable serif) matching `mercianwealth.com` and `cerbosolutions.com`.
   - **Interface / Reading:** `Space Grotesk` & `Inter` with body measures strictly balanced.
   - **Financial Data:** `JetBrains Mono` / `Geist Mono` with `tabular-nums` alignment for all currency, timestamps, and statutory codes.
2. **Cerbo-Grade HUD Telemetry & Instrumentation:**
   - **Corner Reticles:** Four corner brackets (`.hud-bracket-tl`, `.hud-bracket-tr`, `.hud-bracket-bl`, `.hud-bracket-br`) framing all operational cards.
   - **Tactile Hairlines:** Micro-borders with `rgba(255, 255, 255, 0.08)` and subtle emerald focus rings.
   - **Live Telemetry:** Real-time UTC clock ticker, balanced double-entry engine status pill (`DE: BALANCED`), and active accounting period indicator.
3. **Global Command Palette (`Ctrl + K` / `⌘K`):**
   - Instant keyboard navigation to any module, accounting action, or entity switch without touching the mouse.
4. **Interactive Financial Modeling & Simulator (`/simulator`):**
   - **Section 24 SPV Forecaster:** Interactive sliders simulating exact £ tax savings for `Sukhpreet Kaur Legacy Wealth Limited` compared to personal property ownership.
   - **CT600 Marginal Relief Interactive Curve:** Real-time slider mapping the 19% small profits rate to the 25% main rate with marginal relief taper calculations.
   - **Director Extraction Matrix:** Comparative modeling of tax-free DLA repayments vs. dividends vs. PAYE salary.

---

## 8. CerboSolutions Multi-Page Architecture & 100% Visual Parity Plan

In accordance with strict visual auditing of `cerbosolutions.com`, Mercian Wealth Accounting features a 1:1 visual match to CerboSolutions' aesthetic, brutalist typography, tactile layout, HUD reticles, and interactive components, tailored with bespoke Mercian Wealth branding and UK statutory accounting capability:

```
CERBOSOLUTIONS ARCHITECTURAL MATCH (MERCIAN WEALTH ACCOUNTING OS):
┌─────────────────────────────────────────────────────────────────────────────┐
│ HUD FRAMEWORK: 4 Corner Reticles · London UTC Clock · 60 FPS · Chapter Nav  │
├───────────────────┬─────────────────────────────────────────────────────────┤
│ CerboSolutions    │ Mercian Wealth Accounting OS (Bespoke Copy & System)    │
├───────────────────┼─────────────────────────────────────────────────────────┤
│ 1. Home (/)       │ Home (/): Cinematic Hero, 3 Core Pillars, 3D Canvas,    │
│                   │ Approach Block, Method Steps, CTA                       │
│ 2. Software       │ Custom Software (/custom-software): "Stop Paying Rent   │
│    (/software)    │ on Accounting Software", 5-Year SaaS Cost Calculator,   │
│                   │ What Can Be Replaced, Industry Matrix, FAQ, CTA         │
│ 3. Work (/work)   │ Work (/work): Gallery of 3D Client Portals, Live OS     │
│                   │ Systems (Legacy Wealth SPV, Automation Hub, DLA Escrow) │
│ 4. About (/about) │ About (/about): "One Discipline, Zero Hand-offs",       │
│                   │ Accounting Mathematics & Software in the Same System    │
│ 5. Contact        │ Contact (/contact): Tactical Brutalist Commission Form, │
│    (/contact)     │ Live Validation, Instant Response Guarantee             │
│ 6. Privacy        │ Privacy (/privacy): Zero-Cookie Institutional Notice    │
│ 7. OS Suite       │ Integrated Accounting Console (/dashboard, /banking,    │
│                   │ /sales, /expenses, /ledger, /tax, /dla, /simulator)     │
└───────────────────┴─────────────────────────────────────────────────────────┘
```

### Visual Parity Standards:
- **Palette:** Pure obsidian `#000000` / `#050907` background, tactile borders `rgba(255,255,255,0.08)`, subtle emerald `#10b981` telemetry accents, and crisp white typography.
- **Typography:** `Cinzel` display headings, `Space Grotesk` structural captions, `Inter` body prose, and `JetBrains Mono` / `Geist Mono` financial figures with `tabular-nums`.
- **Navigation:** Persistent institutional header with Audio synthesiser toggle, numbered chapter full-screen drawer (`01 Home`, `02 Software`, `03 Work`, `04 About`, `05 Contact`, `06 Open Accounting OS`), and instant Client Portal access.
- **Responsiveness:** Flawless layout across iPhone 14 Pro (393px), iPhone SE (375px), and desktop viewports with 0 horizontal overflow and 0 console errors.
