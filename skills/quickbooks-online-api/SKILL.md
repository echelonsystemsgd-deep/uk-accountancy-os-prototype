---
name: quickbooks-online-api
description: Master guide and operational toolkit for integrating, querying, and managing QuickBooks Online (QBO) Accounting API v3, with specialized engineering for UK Edition accounts, HMRC Making Tax Digital (MTD) VAT, double-entry ledgers, and OAuth 2.0.
---

# QuickBooks Online API (UK Edition & Global v3)

Master operational runbook and procedure for interacting with the QuickBooks Online Accounting REST API v3 (`https://quickbooks.api.intuit.com/v3/company/{realmId}` and sandbox `https://sandbox-quickbooks.api.intuit.com/v3/company/{realmId}`). Follow these instructions to manage sales invoices, supplier bills, customer/supplier ledgers, banking feeds, general journals, UK VAT tax calculations, and statutory reports without errors.

---

## When using this skill:

1. **Verify Environment, OAuth 2.0 Credentials & Realm ID**:
   - Every API request requires a valid OAuth 2.0 Bearer token (`Authorization: Bearer <token>`) and the target company's `realmId` (Company ID) in the URL path.
   - Confirm whether the environment is **Sandbox** (`https://sandbox-quickbooks.api.intuit.com`) or **Production** (`https://quickbooks.api.intuit.com`).
   - Check the token lifecycle: Access tokens expire after **60 minutes**. Refresh tokens expire after **101 days** and rotate upon every refresh. Implement automatic token refresh with safety buffers.
   - **Always include `minorversion=75` (or higher)** as a query parameter on every request to ensure the modern schema and UK tax fields are enabled.

2. **Strict UK VAT & Localization Rules (Non-Negotiable)**:
   - **Error 6000 Prevention**: UK-localized QuickBooks companies enforce HMRC tax validation. Creating an Invoice, Bill, or Sales Receipt without explicit `TaxCodeRef` or with invalid tax mappings will fail with `Business Validation Error 6000: Make sure all your transactions have a VAT rate before you save`.
   - Never hardcode arbitrary tax IDs. Always query the `TaxCode` endpoint (`SELECT * FROM TaxCode`) for the specific `realmId` and map to standard UK codes:
     * Standard Rate (20.0% VAT)
     * Reduced Rate (5.0% VAT)
     * Zero Rate (0.0% VAT)
     * Exempt
     * No VAT / Out of Scope
     * Reverse Charge (CIS / Cross-border B2B)
   - Include `GlobalTaxCalculation` (`TaxExcluded` or `TaxInclusive`) on transaction headers.

3. **Adhere to QuickBooks Object & Currency Invariants**:
   - **Optimistic Locking (`SyncToken`)**: When updating or deleting an existing entity, you **must** supply its current `Id` and `SyncToken`. Failing to provide the latest `SyncToken` throws `Error 5010: Stale Object Error`.
   - **Double-Entry Journal Rule**: All `JournalEntry` payloads must balance exactly: $\sum \text{Debits} = \sum \text{Credits}$.
   - **Intuit Query Language (IQL)**: String literals in queries **must be enclosed in single quotes** (e.g., `WHERE DisplayName = 'Smith & Co'`). Double quotes produce syntax errors.
   - **Pagination**: Use `STARTPOSITION` (1-based index) and `MAXRESULTS` (max 1000).

4. **Review Relevant References & Tools**:
   - OAuth 2.0 & Token Lifecycle: [oauth2-and-tokens.md](./references/oauth2-and-tokens.md)
   - UK VAT & HMRC Tax Architecture: [uk-vat-and-taxes.md](./references/uk-vat-and-taxes.md)
   - UK Chart of Accounts (COA): [chart-of-accounts.md](./references/chart-of-accounts.md)
   - Sales Invoices & Customers: [invoices-and-sales.md](./references/invoices-and-sales.md)
   - Supplier Bills & Receipts: [bills-and-expenses.md](./references/bills-and-expenses.md)
   - Payments & Bank Reconciliation: [payments-and-banking.md](./references/payments-and-banking.md)
   - General Journal Entries: [journal-entries.md](./references/journal-entries.md)
   - Intuit Query Language (IQL) & CDC: [query-and-cdc-api.md](./references/query-and-cdc-api.md)
   - Batch API & Webhook Signatures: [batch-and-webhooks.md](./references/batch-and-webhooks.md)
   - Error Codes & Rate Limit Management: [errors-and-rate-limits.md](./references/errors-and-rate-limits.md)
   - Reusable SDK Scripts: [qbo_client.mjs](./scripts/qbo_client.mjs) (Node.js) & [qbo_client.py](./scripts/qbo_client.py) (Python)

5. **Follow the Standard Execution Workflow**:
   - **Step 1 - Auth & Healthcheck**: Verify access token validity. Call `GET /v3/company/{realmId}/companyinfo/{realmId}` to confirm company name, country (`GB`), and currency (`GBP`).
   - **Step 2 - Tax Cache Initialization**: Query active tax codes via `SELECT * FROM TaxCode WHERE Active = true` and cache mapped IDs.
   - **Step 3 - Ledger & Customer Resolution**: Query or create Customer/Supplier/Account entities, storing their `Id` and `SyncToken`.
   - **Step 4 - Transaction Assembly & Submission**: Construct payload with appropriate `GlobalTaxCalculation`, `DetailType`, `Line`, and `TaxCodeRef`.
   - **Step 5 - Validate Response & Linkages**: Verify entity `Id`, `TotalAmt`, `Balance`, and `LinkedTxn` references in the API response.

---

## Directory & Resource Map

```text
quickbooks-online-api/
├── SKILL.md                          # Main operational runbook (this file)
├── references/                       # Complete API specs, schemas & policies
│   ├── oauth2-and-tokens.md          # OAuth2 flow, refresh token rotation, PKCE
│   ├── uk-vat-and-taxes.md           # HMRC UK VAT, TaxCodes, Error 6000 resolution
│   ├── chart-of-accounts.md          # Account nominal structure, AccountType & SubType
│   ├── invoices-and-sales.md         # Invoices, Customers, line details, PDF export
│   ├── bills-and-expenses.md         # Bills, Suppliers (Vendors), receipt attachables
│   ├── payments-and-banking.md       # Payment allocation, LinkedTxn, Bank deposits
│   ├── journal-entries.md            # Balanced double-entry journals, DLA tracking
│   ├── query-and-cdc-api.md          # IQL syntax, pagination, Change Data Capture
│   ├── batch-and-webhooks.md         # Batch operations (30 items), HMAC-SHA256 webhooks
│   └── errors-and-rate-limits.md     # 500 req/min limit, Error 5010 stale object, Error 6000
├── scripts/                          # Production-ready clients & testing tools
│   ├── qbo_client.mjs                # Node.js ES Module client with token refresh & UK VAT
│   ├── qbo_client.py                 # Python 3 client (urllib standard library only)
│   ├── test_connection.mjs           # CLI tool to verify auth, company, & tax codes
│   ├── sync_journal.mjs              # CLI tool to submit a balanced general journal
│   └── verify_webhook.mjs            # CLI script to verify Intuit webhook HMAC signatures
├── assets/                           # Valid production templates & schemas
│   ├── .env.qbo.example              # Environment variables template
│   ├── sample_uk_invoice.json        # Valid UK VAT sales invoice payload
│   ├── sample_uk_bill.json           # Valid UK supplier bill payload
│   ├── sample_journal_entry.json     # Valid balanced journal entry payload
│   ├── sample_batch_request.json     # Valid multi-operation batch payload
│   └── sample_webhook_payload.json   # Intuit webhook notification payload
└── agents/
    └── openai.yaml                   # Skill UI metadata
```
