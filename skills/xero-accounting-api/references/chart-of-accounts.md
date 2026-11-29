# Xero Accounting API: UK Chart of Accounts (COA)

Managing nominal ledger accounts, account codes, and account classes.

---

## 1. UK Standard Account Types & Ranges

| Range | Nominal Code | Account Name | `Type` | `Class` | Default TaxType |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **001-099** | 090 | Bank Account | `BANK` | `ASSET` | `NONE` |
| **200-299** | 200 | Sales Revenue | `REVENUE` | `REVENUE` | `OUTPUT2` |
| **200-299** | 210 | Residential Rental Income | `REVENUE` | `REVENUE` | `EXEMPTOUTPUT` |
| **300-399** | 310 | Cost of Goods Sold | `DIRECTCOSTS` | `EXPENSE` | `INPUT2` |
| **400-499** | 400 | Advertising & Marketing | `EXPENSE` | `EXPENSE` | `INPUT2` |
| **400-499** | 410 | Software Subscriptions | `EXPENSE` | `EXPENSE` | `INPUT2` |
| **400-499** | 420 | Property Maintenance | `EXPENSE` | `EXPENSE` | `INPUT2` |
| **600-699** | 620 | Accounts Receivable (Debtors)| `CURRENT` | `ASSET` | `NONE` |
| **800-899** | 800 | Accounts Payable (Creditors) | `CURRLIAB` | `LIABILITY` | `NONE` |
| **800-899** | 835 | Director's Loan Account (DLA)| `CURRLIAB` | `LIABILITY` | `NONE` |
| **900-999** | 990 | Retained Earnings | `EQUITY` | `EQUITY` | `NONE` |

---

## 2. Querying Accounts

```http
GET https://api.xero.com/api.xro/2.0/Accounts?where=Status=="ACTIVE"
Authorization: Bearer <TOKEN>
xero-tenant-id: <TENANT_ID>
Accept: application/json
```

---

## 3. Creating a UK Nominal Account

```http
POST https://api.xero.com/api.xro/2.0/Accounts
Authorization: Bearer <TOKEN>
xero-tenant-id: <TENANT_ID>
Content-Type: application/json
```

### Example: Creating Director's Loan Account
```json
{
  "Code": "835",
  "Name": "Director Loan Account - Sukhpreet Kaur",
  "Type": "CURRLIAB",
  "TaxType": "NONE",
  "Description": "Running ledger balance of director injections and drawings",
  "EnablePaymentsToAccount": true
}
```
*Note: Setting `"EnablePaymentsToAccount": true` allows direct settlement of invoices or bills via the Director Loan Account.*

### Example: Creating Software & AI Infrastructure (Expense)
```json
{
  "Code": "415",
  "Name": "Software Subscriptions & AI API Infrastructure",
  "Type": "EXPENSE",
  "TaxType": "INPUT2",
  "Description": "Monthly cloud infrastructure, SaaS, and AI model API consumption"
}
```
