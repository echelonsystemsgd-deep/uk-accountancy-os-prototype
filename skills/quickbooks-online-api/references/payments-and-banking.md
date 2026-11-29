# QuickBooks Online API: Payments & Bank Transactions

Handle customer payments, bill settlements, deposits, and bank reconciliations.

---

## 1. Receiving a Customer Payment (`Payment`)

When a customer pays an issued Invoice, create a `Payment` entity and link it to the invoice via `LinkedTxn`.

```http
POST https://quickbooks.api.intuit.com/v3/company/{realmId}/payment?minorversion=75
Content-Type: application/json
```

**Payload:**
```json
{
  "CustomerRef": {
    "value": "15"
  },
  "TotalAmt": 5400.00,
  "DepositToAccountRef": {
    "value": "35",
    "name": "Barclays Business Current Account"
  },
  "TxnDate": "2026-11-29",
  "PaymentMethodRef": {
    "value": "1" 
  },
  "Line": [
    {
      "Amount": 5400.00,
      "LinkedTxn": [
        {
          "TxnId": "142",
          "TxnType": "Invoice"
        }
      ]
    }
  ]
}
```
**Outcome:** Automatically sets the invoice status to `Paid` and updates the customer's outstanding balance to £0.00.

---

## 2. Paying a Supplier Bill (`BillPayment`)

When the business settles a supplier bill:

```http
POST https://quickbooks.api.intuit.com/v3/company/{realmId}/billpayment?minorversion=75
Content-Type: application/json
```

**Payload:**
```json
{
  "VendorRef": {
    "value": "24"
  },
  "TotalAmt": 408.00,
  "PayType": "Check",
  "CheckPayment": {
    "BankAccountRef": {
      "value": "35",
      "name": "Barclays Business Current Account"
    }
  },
  "TxnDate": "2026-11-29",
  "Line": [
    {
      "Amount": 408.00,
      "LinkedTxn": [
        {
          "TxnId": "189",
          "TxnType": "Bill"
        }
      ]
    }
  ]
}
```

---

## 3. Bank Account Deposits (`Deposit`)

Direct income (such as interest received or untracked cash deposits):

```http
POST https://quickbooks.api.intuit.com/v3/company/{realmId}/deposit?minorversion=75
Content-Type: application/json
```

**Payload:**
```json
{
  "DepositToAccountRef": {
    "value": "35",
    "name": "Barclays Business Current Account"
  },
  "TxnDate": "2026-11-29",
  "Line": [
    {
      "Amount": 125.50,
      "DetailType": "DepositLineDetail",
      "DepositLineDetail": {
        "AccountRef": {
          "value": "89",
          "name": "Bank Interest Income"
        }
      }
    }
  ]
}
```

---

## 4. Internal Account Transfers (`Transfer`)

Transferring money between two company accounts (e.g., from Current Account to Tax Reserve Account):

```http
POST https://quickbooks.api.intuit.com/v3/company/{realmId}/transfer?minorversion=75
Content-Type: application/json
```

**Payload:**
```json
{
  "FromAccountRef": {
    "value": "35",
    "name": "Barclays Business Current Account"
  },
  "ToAccountRef": {
    "value": "38",
    "name": "Barclays Corporation Tax Reserve Account"
  },
  "Amount": 2500.00,
  "TxnDate": "2026-11-29"
}
```
Does not generate P&L profit/loss; moves cash between balance sheet current assets.
