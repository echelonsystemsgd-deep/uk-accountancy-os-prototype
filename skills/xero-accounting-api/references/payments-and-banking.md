# Xero Accounting API: Payments & Bank Transactions

Handle customer payment receipts, bill settlements, bank transactions (`SPEND`/`RECEIVE`), and transfers.

---

## 1. Applying a Payment to an Invoice / Bill

A `Payment` links an authorized `Invoice` (`ACCREC` or `ACCPAY`) with a `BankAccount`.

```http
POST https://api.xero.com/api.xro/2.0/Payments
Authorization: Bearer <TOKEN>
xero-tenant-id: <TENANT_ID>
Content-Type: application/json
```

**Payload:**
```json
{
  "Invoice": {
    "InvoiceID": "142a78b9-53e2-45e0-94d3-4a0e96035b80"
  },
  "Account": {
    "Code": "090"
  },
  "Date": "2026-11-29",
  "Amount": 4200.00,
  "Reference": "BACS Bank Transfer Ref: MWA-101"
}
```
**Outcome:** Updates the invoice to `PAID` if the amount settles the full balance, and credits the bank account ledger (`090`).

---

## 2. Direct Bank Transactions (`SPEND` & `RECEIVE`)

For transactions that do not originate from an invoice or bill (such as bank fees, interest income, or direct card purchases):

```http
POST https://api.xero.com/api.xro/2.0/BankTransactions
Authorization: Bearer <TOKEN>
xero-tenant-id: <TENANT_ID>
Content-Type: application/json
```

### Example: Direct Bank Spend (Card Expense)
```json
{
  "BankTransactions": [
    {
      "Type": "SPEND",
      "Contact": {
        "Name": "GitHub"
      },
      "BankAccount": {
        "Code": "090"
      },
      "Date": "2026-11-28",
      "LineAmountTypes": "Exclusive",
      "LineItems": [
        {
          "Description": "GitHub Team Subscription",
          "Quantity": 1.0,
          "UnitAmount": 32.00,
          "AccountCode": "415",
          "TaxType": "INPUT2"
        }
      ]
    }
  ]
}
```

### Example: Direct Bank Receive (Interest Received)
```json
{
  "BankTransactions": [
    {
      "Type": "RECEIVE",
      "Contact": {
        "Name": "Barclays Bank UK"
      },
      "BankAccount": {
        "Code": "090"
      },
      "Date": "2026-11-29",
      "LineAmountTypes": "NoTax",
      "LineItems": [
        {
          "Description": "Monthly Gross Business Interest Received",
          "Quantity": 1.0,
          "UnitAmount": 145.20,
          "AccountCode": "270",
          "TaxType": "NONE"
        }
      ]
    }
  ]
}
```

---

## 3. Bank Account Transfers (`BankTransfers`)

Transferring liquidity between internal company accounts (e.g., from Barclays Current to Corporation Tax Reserve):

```http
POST https://api.xero.com/api.xro/2.0/BankTransfers
Authorization: Bearer <TOKEN>
xero-tenant-id: <TENANT_ID>
Content-Type: application/json
```

**Payload:**
```json
{
  "FromBankAccount": {
    "Code": "090"
  },
  "ToBankAccount": {
    "Code": "092"
  },
  "Amount": 5000.00,
  "Date": "2026-11-29"
}
```
Creates linked spend/receive entries between both bank accounts without affecting P&L profitability.
