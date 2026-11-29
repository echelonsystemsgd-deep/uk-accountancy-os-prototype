# QuickBooks Online API: General Journal Entries

Journal entries are the fundamental double-entry mechanism in accounting. Every `JournalEntry` records debit and credit legs that must balance to zero.

---

## 1. The Balancing Invariant ($\sum Debits = \sum Credits$)

QuickBooks rejects any JournalEntry where total debits do not equal total credits:
$$\sum \text{Debits} = \sum \text{Credits}$$

If unbalanced, the API returns **Error 6000: Total Debits must equal Total Credits**.

---

## 2. Anatomy of a JournalEntry Payload

Each line in the `Line` array must include:
- `DetailType`: `"JournalEntryLineDetail"`
- `JournalEntryLineDetail`:
  - `PostingType`: `"Debit"` or `"Credit"`
  - `AccountRef`: Reference to nominal ledger account
  - `Entity` (optional): Customer or Vendor linked to this line (mandatory if debiting/crediting Accounts Receivable or Accounts Payable)
  - `TaxCodeRef` (for UK accounts if tax-relevant): HMRC VAT code

---

## 3. Practical Example: Director Capital Injection into SPV

**Scenario:** Director introduces £30,000 personal funds into company bank account to pay property deposit.
- **Debit:** Bank Current Account (£30,000)
- **Credit:** Director's Loan Account (£30,000)

```http
POST https://quickbooks.api.intuit.com/v3/company/{realmId}/journalentry?minorversion=75
Content-Type: application/json
```

**Payload:**
```json
{
  "TxnDate": "2026-11-29",
  "DocNumber": "DLA-INJECT-001",
  "PrivateNote": "Director personal capital injection for SPV property acquisition",
  "Line": [
    {
      "Description": "Capital introduced to Barclays Current Account",
      "Amount": 30000.00,
      "DetailType": "JournalEntryLineDetail",
      "JournalEntryLineDetail": {
        "PostingType": "Debit",
        "AccountRef": {
          "value": "35",
          "name": "Barclays Business Current Account"
        }
      }
    },
    {
      "Description": "Credit to Director Loan Account (Sukhpreet Kaur)",
      "Amount": 30000.00,
      "DetailType": "JournalEntryLineDetail",
      "JournalEntryLineDetail": {
        "PostingType": "Credit",
        "AccountRef": {
          "value": "92",
          "name": "Director Loan Account"
        }
      }
    }
  ]
}
```

---

## 4. Practical Example: Section 24 / Mortgage Interest Capitalization

**Scenario:** Year-end corporate adjustments transferring mortgage finance interest to allowable corporate deductions:

```json
{
  "TxnDate": "2026-11-29",
  "DocNumber": "YE-S24-001",
  "PrivateNote": "Year-end SPV mortgage interest apportionment under UK CT600",
  "Line": [
    {
      "Description": "Allowable SPV Corporate Mortgage Interest Expense",
      "Amount": 12450.00,
      "DetailType": "JournalEntryLineDetail",
      "JournalEntryLineDetail": {
        "PostingType": "Debit",
        "AccountRef": {
          "value": "114",
          "name": "Mortgage Interest Expense (SPV)"
        }
      }
    },
    {
      "Description": "Accrued Mortgage Liability Settlement",
      "Amount": 12450.00,
      "DetailType": "JournalEntryLineDetail",
      "JournalEntryLineDetail": {
        "PostingType": "Credit",
        "AccountRef": {
          "value": "48",
          "name": "Mortgage Clearing Account"
        }
      }
    }
  ]
}
```

---

## 5. Journal Pre-Validation Pattern (Node.js)

Always validate balance client-side before sending to QuickBooks:

```javascript
export function validateJournalEntry(lines) {
  let debitSum = 0;
  let creditSum = 0;

  for (const line of lines) {
    const detail = line.JournalEntryLineDetail;
    const amount = Number(line.Amount || 0);

    if (detail.PostingType === 'Debit') {
      debitSum += amount;
    } else if (detail.PostingType === 'Credit') {
      creditSum += amount;
    } else {
      throw new Error(`Invalid PostingType: ${detail.PostingType}`);
    }
  }

  // Float precision comparison to 2 decimal places
  const diff = Math.abs(Math.round(debitSum * 100) - Math.round(creditSum * 100));
  if (diff > 0) {
    throw new Error(`Unbalanced Journal Entry! Total Debits (£${debitSum.toFixed(2)}) != Total Credits (£${creditSum.toFixed(2)}).`);
  }
  return true;
}
```
