# UK Accountancy OS: Comprehensive Dashboard Redesign & Bklit Architecture Blueprint

**Document ID:** `IMP-DASH-001`  
**Location:** `/implementation/dashboard.md`  
**Target:** UK Accountancy OS Enterprise Dashboard (`app/(os)/dashboard/page.tsx`)  
**Design Standard:** Professional SaaS Institutional Architecture (inspired by *Rexora Sales Management* & *bklit.com* UI standards)

---

## 1. Executive Summary & Design Critique Resolution

### 1.1 The Critique: Eliminating "Vibecoded" Artefacts
The previous dashboard suffered from symptoms typical of rapidly generated ("vibecoded") interfaces:
1. **Random Colors & Unanchored Accents:** Disconnected use of emerald, amber, and purple without semantic meaning.
2. **Gimmicky Reticles & Overused Terminology:** Tactical HUD brackets and "cockpit" jargon that distract from institutional accounting rigour.
3. **Orange Eyebrow Distractions:** Unnecessary warning/eyebrow text that clutter the top visual hierarchy.
4. **Arbitrary Pixel Spacing:** Inconsistent paddings (`p-5`, `mt-3`, `pt-3`) lacking an 8px rem-based cadence.
5. **Flat or Over-Glowing Cards:** Lack of refined card shadows and subtle inner top-edge highlights that ground enterprise software cards.
6. **Lack of Graphical Polish:** Text-heavy tables lacking modern data visualisation for sales pipelines, outreach performance, and financial vectors.

### 1.2 The New Institutional Design Language
Following the provided reference implementations:
- **Reference 1 (Rexora Dashboard):** Clean, spacious layout with a welcoming director banner, 4 hero metric cards featuring top-right rounded icon badges, bold mono/sans figures, clear percentage trend badges (`+33% vs Last Period`), and `View Details ↗` links. A cohesive 2-column grid featuring a hero financial overview bar/area chart alongside a "Top Performers" panel.
- **Reference 2 (Bklit Area Chart):** High-precision dual-series composable area chart with smooth spline paths, subtle vertical gradient fills, hover vertical cursor rules, and sleek floating tooltip pills.
- **Reference 3 (Bklit Funnel Chart):** Horizontal animated funnel featuring multi-layer halo rings, staged percentage drop-offs, and clear pipeline milestones.
- **Reference 4 (Bklit Radar Chart):** 5-axis pentagonal radar chart with translucent multi-series polygons, vertex indicator dots, and interactive metric comparison.

---

## 2. Design System & Token Foundation (8px Grid & REM Scale)

To prevent visual disorder, every margin, padding, height, width, and gap strictly conforms to the **8px (0.5rem) spatial scale**:

| Step | REM Value | Pixel Equivalent | Primary Usage |
| :--- | :--- | :--- | :--- |
| `space-1` | `0.25rem` | 4px | Micro-badges, icon offsets |
| `space-2` | `0.5rem` | 8px | Button padding-x, gap between icon and text |
| `space-3` | `0.75rem` | 12px | Badge padding, secondary text spacing |
| `space-4` | `1.0rem` | 16px | Standard card interior padding (mobile), card gaps |
| `space-6` | `1.5rem` | 24px | Standard card interior padding (desktop), section gaps |
| `space-8` | `2.0rem` | 32px | Major section breaks, page header vertical spacing |
| `space-12`| `3.0rem` | 48px | Page margins, empty state spacing |

### 2.1 Cohesive Palette Definition
Rather than mixing incompatible accents, we double down on an institutional financial palette:
- **Background Base:** Ultra-deep obsidian slate `#090D16` / `#0C101D` with subtle radial lighting.
- **Card Surface:** Layered obsidian `#111827` to `#162032` with a 1px border `rgba(255, 255, 255, 0.08)`.
- **Card Inner Shadow & Elevation:**
  - Card Drop Shadow: `0 4px 20px -2px rgba(0, 0, 0, 0.5), 0 2px 6px -1px rgba(0, 0, 0, 0.4)`
  - Card Inner Highlight: `inset 0 1px 0 0 rgba(255, 255, 255, 0.08)` (gives physical depth without muddy borders).
- **Primary Brand Accent (Institutional Mint/Emerald):** `#10B981` (primary indicators, positive variance), with soft background tint `rgba(16, 185, 129, 0.12)`.
- **Secondary Metric Accent (Azure/Sky):** `#38BDF8` (cash flow, bank liquidity, secondary area series).
- **Alert/Attention Accent (Amber):** `#F59E0B` (corporation tax liabilities, pending reconciliations).
- **Negative Accent (Rose):** `#F43F5E` (outgoings, overdue items, negative variance).
- **Neutral Typography:** Pure White `#FFFFFF` for primary figures, Slate-400 `#94A3B8` for labels, Slate-600 `#475569` for dividers.

---

## 3. Reference Visual Elements & Component Mapping

### 3.1 Hero Metric Cards (Image 1 - Rexora Pattern)
Each KPI card adheres to a unified 4-element structure:
1. **Top Row:** Metric title (e.g. *Total Bank Liquidity*) in `text-xs font-medium text-slate-400` + Top-right rounded icon container (`w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-emerald-400`).
2. **Hero Figure:** Large display number (`text-2xl lg:text-3xl font-bold tracking-tight text-white font-mono`).
3. **Trend / Context Badge:** Pill badge displaying percentage trend (`+X.X% vs Last Month` or status description) with directional arrow.
4. **Action Link:** Subdued `View Details ↗` link in `text-xs text-slate-400 hover:text-white` routing directly to the dedicated module (Banking, Sales, DLA, or Tax).

### 3.2 Main Chart: Dual-Series Area Chart (Image 2 - Bklit Pattern)
- Composable SVG area chart rendering 12-month or 30-day timeline.
- Dual series:
  - Series A: **Turnover / Invoiced Gross Revenue** (Emerald gradient `#10B981` to transparent).
  - Series B: **Operating Costs & Allowable Expenses** (Azure/Slate gradient `#38BDF8` to transparent).
- Interactive hover cursor vertical line with snap-to-point coordinates.
- Floating tooltip displaying exact date and formatted GBP figures.
- Clean x-axis month labels and y-axis currency scale.

### 3.3 Pipeline & Operations Funnel (Image 3 - Bklit Pattern)
An animated horizontal multi-stage funnel with layered concentric halo rings:
- **For Mercian Wealth Automation (Agency & AI Systems):**
  - Stage 1: **Outreach Prospects** (e.g., 2,500 target UK accounting firms & enterprises) - 100%
  - Stage 2: **Engaged Contacts** (e.g., 1,280 opened/replied) - 51%
  - Stage 3: **Audit Delivered** (e.g., 640 practice diagnostics completed) - 26%
  - Stage 4: **Proposals Submitted** (e.g., 280 commercial retainers pitched) - 11%
  - Stage 5: **Closed Retainers** (e.g., 115 active £2,500/mo clients) - 5%
- **For Sukhpreet Kaur Legacy Wealth Limited (SPV Property):**
  - Stage 1: **Market Acquisitions Evaluated** - 100%
  - Stage 2: **Pre-Approved Mortgages (S24 Eligible)** - 62%
  - Stage 3: **Due Diligence & Valuation Complete** - 38%
  - Stage 4: **AST Tenancy Enquiries** - 20%
  - Stage 5: **Fully Occupied Income-Yielding Assets** - 10%
- Provides instantaneous visual state of commercial outreach and asset pipelines.

### 3.4 Multi-Vector Radar Chart (Image 4 - Bklit Pattern)
A 5-axis pentagonal radar diagram assessing practice health and operational vectors:
- **5 Vectors:**
  1. *Liquidity & Runway* (Cash coverage vs monthly outgoings)
  2. *Profit Margin Efficiency* (Net profit before tax %)
  3. *Tax Shield Optimisation* (Section 24 / Capital allowances utilisation)
  4. *Debtor Days / Cash Conversion* (Invoiced vs collected turnaround)
  5. *Pipeline Growth Velocity* (Outreach momentum and retention rate)
- Interactive polygon overlay comparing **Current Performance** vs **Target Benchmark**.

### 3.5 Secondary Panels (Rexora Pattern)
- **Top Contributors Panel:**
  - For Mercian: Top Retainer Clients (Client Name, Tier, Monthly Fee, Status).
  - For Legacy Wealth: Top Yielding Properties (Address, Monthly Rent, S24 Interest, Tenant).
- **Quick Action Bar:** Direct access to *New Invoice*, *Record Bill*, *Bank Reconcile*, and *Tax Simulator*, plus *Zero Data* and *Sample Data* controls.

---

## 4. Dual-Client Adaptation Matrix

| Feature | Client A: Sukhpreet Kaur Legacy Wealth Ltd (SPV) | Client B: Mercian Wealth Automation (Trading Agency) |
| :--- | :--- | :--- |
| **Hero Metric 1** | Total Liquid Capital (Cash in NatWest/Starling) | Bank Liquidity (NatWest & Operating Reserves) |
| **Hero Metric 2** | Net Rental Yield & Operating P&L | Agency Operating Profit (EBITDA) |
| **Hero Metric 3** | Director's Loan Account (Tax-Free Credit Due) | Outstanding Invoices (Accounts Receivable) |
| **Hero Metric 4** | Corporation Tax Accrual (S24 Shielded CT600) | Corporation Tax & 20% VAT Accrual |
| **Area Chart** | Rental Income vs Mortgage Interest & Maintenance | Invoiced Revenue vs Operating Costs & Cloud Infra |
| **Funnel Chart** | Property Acquisition & AST Tenancy Pipeline | Commercial Outreach & Retainer Acquisition Funnel |
| **Radar Chart** | SPV Asset Health (LTV, Yield, S24, Occupancy, Liquidity) | Practice Health (Liquidity, Margin, Turnaround, CAC, Retention) |
| **Secondary Panel**| AST Tenancy & Asset Valuation Roster | Active Client Retainers & Invoicing Status |

---

## 5. Mobile Optimisation Architecture

1. **Touch-Zone Layout:** All interactive buttons and tab pills enforce minimum `44px` height and touch-friendly padding.
2. **Single-Column Grid Collapsing:**
   - On screens `< 640px` (mobile), the 4 KPI cards stack into a single column or 2x2 compact grid.
   - The Area Chart, Funnel, and Radar gracefully collapse from multi-column rows into vertically stacked modular cards.
3. **SVG Responsive ViewBoxes:** All charts use dynamic SVG `viewBox` coordinates with `width="100%"` and preserveAspectRatio so diagrams never clip or trigger horizontal scrollbars.
4. **Table Card Fallbacks / Scroll Containment:** Tables use strict `overflow-x-auto` with sticky headers or mobile card representations to eliminate viewport distortion.

---

## 6. Zero-State Data Architecture & Clean Reset Protocol

The user explicitly requires:
> *"visually audit check evruythign for functionality and performance, then once checkcned, set evrything to 0 so tht im able to add data."*

### Zero-State Engineering Requirements:
1. **Mathematical Safety:**
   - Safe division helper (`safeDivide(num, denom)`) to prevent `NaN%` or `Infinity%` when turnover or values are `0`.
   - Radar charts, Funnel charts, and Area charts must render empty/baseline states without breaking SVG paths or crashing.
2. **Clear / Reset Mechanism:**
   - Integrate an active state toggle or blank state initialisation:
     - All cash: `£0.00`
     - Turnover: `£0.00`
     - Invoices: `0`
     - Bills: `0`
     - Properties: `0` (or empty array)
     - DLA: `£0.00`
     - Tax Due: `£0.00`
   - Store supports both `clearEntityData(entityId)` and `resetEntitySampleData(entityId)` so the user can freely toggle between clean blank zero-slate and demo verification.
3. **Final Delivery State:** Set the default operational state to **0** (blank ledger) after visual audit, allowing immediate manual or automated data entry.

---

## 7. Execution Checklist

- [x] Phase 1: Architectural Blueprint drafted & saved to `/implementation/dashboard.md`
- [ ] Phase 2: Create reusable Bklit-grade components in `/components/dashboard/`:
  - `BklitAreaChart.tsx`
  - `BklitFunnelChart.tsx`
  - `BklitRadarChart.tsx`
  - `BklitProfitBarChart.tsx`
  - `MetricCard.tsx`
- [ ] Phase 3: Rewrite `app/(os)/dashboard/page.tsx` adhering to Rexora aesthetic and incorporating the bklit charts for both entities.
- [ ] Phase 4: Mobile responsiveness and cross-device visual check.
- [ ] Phase 5: Verification of zero-state calculations and setting active metrics to 0 for user data input.
