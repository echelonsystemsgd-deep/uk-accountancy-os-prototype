# Mercian Wealth Accounting (MWA) | Next-Gen UK Accountancy OS

[![Next.js 14](https://img.shields.io/badge/Next.js-14.2_App_Router-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0_Strict-000000?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-Monochrome-000000?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_Particles-000000?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth_&_DB-000000?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)

A high-performance UK statutory accounting operating system, purpose-built for multi-entity operations, property investment SPVs, trading automation agencies, and chartered accountants. Engineered to exceed the capabilities of QuickBooks and Xero with native Section 24 compliance, FRS 102/105 balanced double-entry general ledger, and real-time HMRC MTD readiness.

---

## 1. Visual & Design Architecture

- **Resend Monochrome Palette:** Void black (`#000000`), micro-fine borders (`border-white/[0.08]`), inner card hairline reflections (`inset 0 1px 0 0 rgba(255, 255, 255, 0.07)`), chamfered `.cerbo-pill` buttons, and crisp high-contrast typography.
- **Procedural 3D WebGL World & Particle Morphing Engine:**
  - Full-viewport WebGL canvas with procedurally generated FBM sky dome, star twinkling, 3-tier parallax mountain ridges with 1D fractal noise, and an elliptical reflective lake plane featuring Three.js `Reflector` and wave ripple displacement shaders.
  - 28,672-particle GPGPU computation engine (`GPUComputationRenderer`) running under-damped spring physics, ambient curl noise, and velocity drag.
  - Continuous scroll-driven shape morphing across 8 sections:
    - **SEC 01 & 02:** 3D Particle Chess Knight Character (`knight`)
    - **SEC 03:** Browser / Console contour outline (`browser`)
    - **SEC 04:** Interlocking rotating mechanical gears (`gears`)
    - **SEC 05:** Pulsing mathematical AI spark / star (`spark`)
    - **SEC 06:** 3D perspective-tilted cards hovering over water with particle ring (`ring`)
    - **SEC 07:** 4-step glassmorphic method grid with 3D Chess Board (`board`)
    - **SEC 08:** Direct client access portal with centered 3D Chess Knight
- **Viewport HUD:** 4 corner reticles, 4 crosshairs (`+`), live bottom-left ticker (`SEC 0X / 08 · XXX%`), bottom-right clock & FPS (`LONDON HH:MM:SS · XX FPS`), right vertical progress bar.
- **Zero Layout Shifts & Modal Scroll Lock:** Every modal (`CommandPalette`, `Record Transaction`, `New Invoice`, `New Bill`, `Post Journal`, `Register Asset`) enforces strict `document.body.style.overflow = "hidden"` to prevent background scroll interference on mobile and desktop.
- **100% Mobile Ergonomic:** Fully responsive on iPhone 15/16 Pro screens (`390px` width) with touch-friendly navigation, quick-switcher, and command palette (`Ctrl/Cmd + K`).

---

## 2. Dual Multi-Entity Engine

The software natively segregates ledgers, bank feeds, tax regimes, and statutory filings across two core operational profiles:

### Entity A: Sukhpreet Kaur Legacy Wealth Limited
- **Company Number:** `15984210` (England & Wales)
- **Type:** Property Investment Special Purpose Vehicle (SPV)
- **Accounting Standard:** FRS 105 (Micro-entities) / FRS 102 Section 1A
- **Specializations:**
  - **Section 24 Income Tax (ITTOIA 2005) Shield:** Deducts 100% of corporate buy-to-let mortgage interest against profits (circumventing personal 20% basic rate tax reducer limitations).
  - **Capital Additions Register:** Tracks structural improvements, HVAC/boiler installations, and HMO conversions separately from deductible repairs.
  - **AST Tenancy & Rent Ledger:** Multi-unit tracking with rent status indicators and Tenancy Deposit Scheme references.

### Entity B: Mercian Wealth Automation
- **Company Number:** `16091244` (England & Wales)
- **Type:** Trading AI & Digital Automation Agency
- **VAT Status:** Standard Rate (20%) — MTD for VAT Compliant
- **Specializations:**
  - **Quarterly VAT Box 1–9 Engine:** Real-time computation of Output VAT, Input VAT, and net HMRC liability.
  - **Client Retainers & SaaS Invoicing:** Automated recurring invoice generation with payment status reconciliation.
  - **Cross-Border reverse charge mechanics** and automated expense allocation.

---

## 3. Core Software Modules

| Route | Module | Key Features |
| :--- | :--- | :--- |
| `/` | **Landing Page** | Three.js WebGL hero, live Section 24 tax calculator, 3-tab interactive console, and enterprise trust metrics. |
| `/login` | **Authentication Gateway** | Supabase authentication with client profile selector, passkey credentials, and instant test bypass. |
| `/dashboard` | **Statutory Overview** | Real-time P&L, Section 24 savings metric, CT600 tax estimate, quick bank balance, and one-click data reset / sample data restore. |
| `/banking` | **Bank Feed & Feeds** | Simulated live Open Banking feed, AI nominal code auto-matching (confidence scoring), and custom transaction recording modal. |
| `/properties` | **Property Portfolio** | Full property asset tracker with purchase price, current valuation, mortgage balance, monthly rent, and new asset registration. |
| `/sales` | **Sales Ledger (AR)** | Invoice generator with line item builders, tax scheme tags (`OUTPUT2`, `EXEMPTOUTPUT`), and payment settlement workflows. |
| `/expenses` | **Bills & Purchases (AP)** | Supplier bill recording, OCR invoice metadata ingestion, property attribution, and payment status updates. |
| `/ledger` | **General Ledger & COA** | 30+ statutory nominal codes across 6 balance sheet classifications, balanced DR=CR checks, and manual journal posting voucher modal. |
| `/dla` | **Director's Loan Account** | Tax-free capital injection and withdrawal ledger with Section 455 CTA 2010 33.75% tax penalty exposure protection. |
| `/tax` | **CT600 & VAT MTD** | Corporation Tax computation with UK marginal relief (19% to 25%), full VAT return simulator, and Companies House readiness checklist. |
| `/reporting` | **Financial Statements** | Live Income Statement (P&L), Balance Sheet, and Trial Balance with one-click A4 PDF export. |
| `/simulator` | **Interactive Sandbox** | Step-by-step transaction ingestion, auto-classification, and statutory posting demonstrator. |

---

## 4. Double-Entry Balanced Architecture

Every financial event complies with the statutory double-entry identity:

$$\text{Assets} = \text{Liabilities} + \text{Equity}$$

```
Sales Invoice:        DR Trade Debtors (2000)          CR Turnover (5000)
Supplier Bill:        DR Property Repairs (7020)       CR Accounts Payable (3000)
Bank Transaction:     DR Bank Current (2010)           CR Rent Income (5000)
DLA Injection:        DR Bank Current (2010)           CR Director Loan (3010)
Manual Journal:       DR Accruals (3050)               CR Management Fees (7030)
```

---

## 5. Technology Stack

- **Framework:** Next.js 14.2 (App Router)
- **Frontend:** React 18, TypeScript, Tailwind CSS, Lucide Icons
- **3D / Graphics:** Three.js (WebGL Particle Canvas)
- **Authentication & DB:** Supabase (`@supabase/supabase-js`)
- **PDF Generation:** `jspdf` & `jspdf-autotable`
- **Quality Standards:** Impeccable UI Craft, zero unhandled errors, strict TypeScript safety.

---

## 6. Getting Started

### Prerequisites
- Node.js 18.17+ or 20+
- npm or yarn

### Installation
```bash
# Clone the repository
git clone https://github.com/your-username/uk-accountancy-os-prototype.git
cd uk-accountancy-os-prototype

# Install dependencies
npm install

# Configure environment variables
# Copy .env.local with Supabase credentials:
NEXT_PUBLIC_SUPABASE_URL=https://adpxmjiypuectuefyhyk.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Run development server
npm run dev
```

Visit `http://localhost:3000` to access the landing page, or `http://localhost:3000/login` to access the accounting system.

### Production Build & Verification
```bash
# Compile and verify all 21 routes with strict TypeScript checks
npm run build

# Start production server
npm start
```

---

## 7. License

Proprietary — Built exclusively for **Mercian Wealth** (`mercianwealth.com`) and associated client holdings (`Sukhpreet Kaur Legacy Wealth Limited` & `Mercian Wealth Automation`).
