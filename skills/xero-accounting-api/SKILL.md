---
name: xero-accounting-api
description: Master guide and operational toolkit for integrating, querying, and managing the Xero Accounting API v2.0, with specialized engineering for UK Edition organizations, HMRC Making Tax Digital (MTD) VAT, double-entry ledgers, and OAuth 2.0.
---

# Xero Accounting API (UK Edition & Global v2.0)

Master operational runbook and procedure for interacting with the Xero Accounting REST API v2.0 (`https://api.xero.com/api.xro/2.0`). Follow these instructions to manage sales invoices (`ACCREC`), supplier bills (`ACCPAY`), bank feeds, manual journals, tracking categories, UK VAT tax types (`OUTPUT2` vs `INPUT2`), and statutory financial reports without errors.

---

## When using this skill:

1. **Verify OAuth 2.0 Credentials, Token Expiration & `xero-tenant-id`**:
   - Every API request requires a valid OAuth 2.0 Bearer token (`Authorization: Bearer <token>`) and the mandatory **`xero-tenant-id`** header.
   - If `xero-tenant-id` is omitted, Xero returns `400 Bad Request` or `403 Forbidden`. Discover available tenants via `GET https://api.xero.com/connections`.
   - **Strict Token Lifecycle**:
     * Access tokens expire after **30 minutes (1,800 seconds)**—shorter than QuickBooks!
     * Refresh tokens expire after **60 days** and **rotate on every refresh**.
     * Always persist the newly returned `refresh_token` immediately. If a revoked token is used, Xero invalidates the entire authorization.

2. **Strict UK VAT TaxType & Account Class Rules (Non-Negotiable)**:
   - **Account Class TaxType Alignment**: Xero strictly validates that tax types match the account class in the Chart of Accounts. Mismatching will throw `"The TaxType code cannot be used with account code 'XXX'"`:
     * **`OUTPUT2`** (20% VAT on Income): **Only** allowed on `REVENUE` / `SALES` accounts.
     * **`INPUT2`** (20% VAT on Expenses): **Only** allowed on `EXPENSE`, `DIRECTCOSTS`, or `CURRLIAB` accounts.
     * **`ZERORATEDOUTPUT`** vs **`ZERORATEDINPUT`**: Zero-rated 0% income vs purchases.
     * **`EXEMPTOUTPUT`** vs **`EXEMPTEXPENSES`**: Exempt 0% income vs purchases.
     * **`NONE`**: Out of scope / No VAT (wages, DLA transfers, dividends).
     * **`REVERSECHARGES`**: Domestic Reverse Charge CIS (Construction) / Cross-border services.
   - Always declare `LineAmountTypes`: `"Exclusive"`, `"Inclusive"`, or `"NoTax"`.

3. **Adhere to Xero Double-Entry & Mathematical Invariants**:
   - **Manual Journals Rule**: In a `ManualJournal`, lines are represented by `LineAmount`. **Debits are positive numbers**, and **Credits are negative numbers**. The sum across all `LineAmount` fields must equal exactly zero:
     $$\sum \text{LineAmounts} = 0.00$$
   - **Transaction Direction Codes**:
     * `ACCREC`: Accounts Receivable (Sales Invoices issued to Customers).
     * `ACCPAY`: Accounts Payable (Supplier Bills received from Vendors).
     * `RECEIVE`: Bank deposit / incoming funds.
     * `SPEND`: Bank withdrawal / outgoing expenditure.

4. **Review Relevant References & Tools**:
   - OAuth 2.0 & Tenant Connections: [oauth2-and-tenants.md](./references/oauth2-and-tenants.md)
   - UK VAT & TaxTypes (`OUTPUT2`/`INPUT2`): [uk-vat-and-taxtypes.md](./references/uk-vat-and-taxtypes.md)
   - UK Chart of Accounts (COA): [chart-of-accounts.md](./references/chart-of-accounts.md)
   - Sales Invoices (`ACCREC`): [sales-invoices-accrec.md](./references/sales-invoices-accrec.md)
   - Supplier Bills (`ACCPAY`): [supplier-bills-accpay.md](./references/supplier-bills-accpay.md)
   - Payments & Bank Transactions: [payments-and-banking.md](./references/payments-and-banking.md)
   - Manual Journals (Double Entry): [manual-journals.md](./references/manual-journals.md)
   - Tracking Categories (SPV Properties/Divisions): [tracking-categories.md](./references/tracking-categories.md)
   - Batch Processing & Webhooks: [batch-and-webhooks.md](./references/batch-and-webhooks.md)
   - Rate Limits & Error Codes: [rate-limits-and-errors.md](./references/rate-limits-and-errors.md)
   - Reusable SDK Scripts: [xero_client.mjs](./scripts/xero_client.mjs) (Node.js) & [xero_client.py](./scripts/xero_client.py) (Python)

5. **Follow the Standard Execution Workflow**:
   - **Step 1 - Auth & Tenant Discovery**: Check access token expiration. Call `GET https://api.xero.com/connections` to verify connection and obtain `tenantId`.
   - **Step 2 - Organization Healthcheck**: Call `GET /Organisation` to confirm legal name, country code (`GB`), and base currency (`GBP`).
   - **Step 3 - Contact Resolution**: Query or create Contact with `Name` and `EmailAddress`. Extract `ContactID`.
   - **Step 4 - Account & Tax Validation**: Verify that selected `AccountCode` class allows the specified `TaxType`.
   - **Step 5 - Transaction Assembly & Submission**: Submit JSON payload with `SummarizeErrors=false` to receive granular validation feedback.
   - **Step 6 - Verification**: Confirm returned status (`AUTHORISED`, `PAID`), `InvoiceID`, and `AmountDue`.

---

## Directory & Resource Map

```text
xero-accounting-api/
├── SKILL.md                          # Main operational runbook (this file)
├── references/                       # Complete API specs, schemas & policies
│   ├── oauth2-and-tenants.md         # 30-min token expiry, refresh token rotation, xero-tenant-id
│   ├── uk-vat-and-taxtypes.md        # OUTPUT2 vs INPUT2, Account class matching, reverse charge
│   ├── chart-of-accounts.md          # 200 Sales, 400 Expenses, 800 DLA, Account Types & classes
│   ├── sales-invoices-accrec.md      # ACCREC invoices, Contacts, Credit Notes, PDF download
│   ├── supplier-bills-accpay.md      # ACCPAY bills, receipt attachments, expense claims
│   ├── payments-and-banking.md       # Payment allocation, BankTransactions (SPEND/RECEIVE), Transfers
│   ├── manual-journals.md            # Double-entry (Debits positive, Credits negative, sum == 0)
│   ├── tracking-categories.md        # SPV Property tracking & division cost centres
│   ├── batch-and-webhooks.md         # Batch updates, x-xero-signature HMAC-SHA256 verification
│   └── rate-limits-and-errors.md     # 60 req/min, 5000 req/day, 5 concurrent, Retry-After
├── scripts/                          # Production-ready clients & testing tools (zero-dependency)
│   ├── xero_client.mjs               # Node.js ES Module client with token refresh & UK VAT
│   ├── xero_client.py                # Python 3 client (urllib standard library only)
│   ├── test_connection.mjs           # CLI tool to verify auth, tenant-id, org & tax rates
│   ├── sync_manual_journal.mjs       # CLI tool to post a balanced manual journal
│   └── verify_webhook.mjs            # CLI tool to verify x-xero-signature HMAC signatures
├── assets/                           # Reusable production templates & valid payloads
│   ├── .env.xero.example             # Environment variables template
│   ├── sample_uk_accrec_invoice.json # Valid UK VAT sales invoice payload
│   ├── sample_uk_accpay_bill.json    # Valid UK supplier bill payload
│   ├── sample_manual_journal.json    # Valid balanced manual journal payload
│   ├── sample_batch_invoices.json    # Valid batch invoice creation payload
│   └── sample_webhook_payload.json   # Valid Xero webhook payload
└── agents/
    └── openai.yaml                   # Skill UI metadata
```
