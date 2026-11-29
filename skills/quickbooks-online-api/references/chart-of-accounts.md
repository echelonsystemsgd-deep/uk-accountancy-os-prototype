# QuickBooks Online API: UK Chart of Accounts (COA)

Every financial transaction in QuickBooks Online posts to nominal ledger accounts.

---

## 1. Account Types & Classifications

QuickBooks categorizes all nominal accounts into 5 primary classifications:

| Classification | `AccountType` | Typical UK Nominal Ranges |
| :--- | :--- | :--- |
| **Asset** | `Bank`, `Accounts Receivable`, `Other Current Asset`, `Fixed Asset` | 1000 - 2999 |
| **Liability** | `Accounts Payable`, `Credit Card`, `Other Current Liability`, `Long Term Liability` | 3000 - 3999 |
| **Equity** | `Equity` | 4000 - 4999 |
| **Revenue** | `Income`, `Other Income` | 5000 - 5999 |
| **Expense** | `Cost of Goods Sold`, `Expense`, `Other Expense` | 6000 - 8999 |

---

## 2. Querying Chart of Accounts

```http
GET https://quickbooks.api.intuit.com/v3/company/{realmId}/query?query=SELECT * FROM Account WHERE Active = true ORDERBY AcctNum&minorversion=75
```

---

## 3. Creating a UK Nominal Account

### Example: Creating Director's Loan Account (Equity / Liability)
```http
POST https://quickbooks.api.intuit.com/v3/company/{realmId}/account?minorversion=75
Content-Type: application/json
```

**Payload:**
```json
{
  "Name": "Director Loan Account - Sukhpreet Kaur",
  "SubAccount": false,
  "Classification": "Liability",
  "AccountType": "Other Current Liability",
  "AccountSubType": "LoanPayable",
  "AcctNum": "3200",
  "Description": "Running balance of director capital introduced and withdrawals",
  "CurrencyRef": {
    "value": "GBP",
    "name": "British Pound"
  }
}
```

### Example: Creating Property Rental Income (Income)
```json
{
  "Name": "Residential Rental Income",
  "Classification": "Revenue",
  "AccountType": "Income",
  "AccountSubType": "OperatingGrant",
  "AcctNum": "5000",
  "TaxCodeRef": {
    "value": "4"
  }
}
```

### Example: Creating Software & Cloud Subscriptions (Expense)
```json
{
  "Name": "Software Subscriptions & API Infrastructure",
  "Classification": "Expense",
  "AccountType": "Expense",
  "AccountSubType": "OfficeGeneralAdministrativeExpenses",
  "AcctNum": "7020"
}
```

---

## 4. Key Rules for Account Management
1. **Name Uniqueness**: Account names must be unique across all active and inactive accounts in the company. Attempting to create an account with an existing name throws **Error 6240: Duplicate Name Exists Error**.
2. **System Protected Accounts**: Accounts like `Accounts Receivable (Debtors)`, `Accounts Payable (Creditors)`, and `Retained Earnings` cannot be deleted.
3. **Sub-Accounts**: Use `ParentRef` and `"SubAccount": true` to nest accounts under parent categories (e.g., nesting individual property expenses under a general property ledger).
