# Xero Accounting API: Manual Journals (Double Entry)

Manual Journals record balanced general ledger adjustments, year-end provisions, and Director's Loan Account (DLA) movements.

---

## 1. The Zero-Sum Balancing Invariant ($\sum LineAmounts = 0.00$)

Unlike systems that use explicit "Debit" and "Credit" objects, Xero uses signed numbers:
- **Debits are POSITIVE numbers** (`+30000.00`)
- **Credits are NEGATIVE numbers** (`-30000.00`)

The sum of all `LineAmount` values across all lines in a `ManualJournal` must equal **exactly zero**:
$$\sum_{i=1}^n \text{LineAmount}_i = 0.00$$

If unbalanced, Xero rejects the journal with:
> `"A validation exception occurred: The document total must be 0"`

---

## 2. LineAmountTypes in Manual Journals

Manual Journals default to `NoTax` unless specified:
- `"TaxExclusive"`: Tax is calculated on top.
- `"TaxInclusive"`: Tax is included inside line amounts.
- `"NoTax"` (Default): For equity movements, DLA, payroll journals, and adjustments.

---

## 3. Practical Example: Director Capital Injection into SPV

**Scenario:** Director introduces £40,000 personal savings to fund an SPV property deposit:
- **Debit (+):** Barclays Business Current Account (`090`)
- **Credit (-):** Director's Loan Account (`835`)

```http
POST https://api.xero.com/api.xro/2.0/ManualJournals
Authorization: Bearer <TOKEN>
xero-tenant-id: <TENANT_ID>
Content-Type: application/json
```

**Payload:**
```json
{
  "ManualJournals": [
    {
      "Narration": "Director personal capital injection for SPV acquisition (Sukhpreet Kaur)",
      "Date": "2026-11-29",
      "Status": "POSTED",
      "LineAmountTypes": "NoTax",
      "JournalLines": [
        {
          "LineAmount": 40000.00,
          "AccountCode": "090",
          "Description": "Capital introduced to Current Account (Debit)",
          "TaxType": "NONE"
        },
        {
          "LineAmount": -40000.00,
          "AccountCode": "835",
          "Description": "Director Loan Account liability increase (Credit)",
          "TaxType": "NONE"
        }
      ]
    }
  ]
}
```

---

## 4. Practical Example: Section 24 Mortgage Apportionment

**Scenario:** Apportioning commercial mortgage interest as an allowable corporate finance expense under UK CT600 rules:

```json
{
  "ManualJournals": [
    {
      "Narration": "Year-end SPV Section 24 corporate mortgage interest relief",
      "Date": "2026-11-29",
      "Status": "POSTED",
      "LineAmountTypes": "NoTax",
      "JournalLines": [
        {
          "LineAmount": 8750.00,
          "AccountCode": "480",
          "Description": "Allowable SPV Mortgage Interest Expense (Debit)",
          "TaxType": "NONE"
        },
        {
          "LineAmount": -8750.00,
          "AccountCode": "840",
          "Description": "Mortgage Clearing Account settlement (Credit)",
          "TaxType": "NONE"
        }
      ]
    }
  ]
}
```

---

## 5. Client-Side Pre-Validation Pattern (Node.js)

```javascript
export function validateXeroJournal(journalLines) {
  let sum = 0;
  for (const line of journalLines) {
    const amt = Number(line.LineAmount || 0);
    sum += amt;
  }

  // Float precision check to 2 decimal places
  const roundedSum = Math.round(sum * 100) / 100;
  if (roundedSum !== 0.0) {
    throw new Error(`Unbalanced Xero Journal! Sum of LineAmounts is £${roundedSum.toFixed(2)}, must be exactly 0.00.`);
  }
  return true;
}
```
