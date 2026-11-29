# Xero Accounting API: UK VAT Architecture & TaxTypes

Xero enforces strict pairing between transaction types, Account Classifications, and `TaxType` codes for UK HMRC VAT compliance.

---

## 1. The Core Tax Validation Rule
If an API client pairs an Output Tax code with an Expense account, or an Input Tax code with a Revenue account, Xero rejects the request:
> `"The TaxType code 'OUTPUT2' cannot be used with account code 'XXX'."`

### Why This Happens:
- **`OUTPUT` codes** record tax collected on behalf of HMRC on sales. They must attach to **Income / Revenue / Sales** accounts.
- **`INPUT` codes** record tax paid on purchases to be reclaimed from HMRC. They must attach to **Expense / Cost of Sales / Asset** accounts.

---

## 2. UK Standard TaxType Reference Table

| TaxType Code | Description | Standard Rate | Target Account Class | Typical Use Cases |
| :--- | :--- | :--- | :--- | :--- |
| **`OUTPUT2`** | 20% VAT on Income | 20.0% | `REVENUE`, `SALES` | Client invoices, consulting fees, automation retainers |
| **`INPUT2`** | 20% VAT on Expenses | 20.0% | `EXPENSE`, `DIRECTCOSTS`, `FIXED` | Software subscriptions, contractor fees, office supplies |
| **`RROUTPUT`** | 5% Reduced Rate Income | 5.0% | `REVENUE` | Reduced rate supplies |
| **`RRINPUT`** | 5% Reduced Rate Expense | 5.0% | `EXPENSE` | Residential energy utilities |
| **`ZERORATEDOUTPUT`** | Zero Rated Income | 0.0% | `REVENUE` | B2B exported services, books |
| **`ZERORATEDINPUT`** | Zero Rated Expenses | 0.0% | `EXPENSE` | Public transport, zero-rated goods |
| **`EXEMPTOUTPUT`** | Exempt Income | 0.0% | `REVENUE` | Residential property rent, financial services |
| **`EXEMPTEXPENSES`** | Exempt Expenses | 0.0% | `EXPENSE` | Bank charges, insurance |
| **`NONE`** | No VAT / Out of Scope | 0.0% | `EQUITY`, `LIABILITY`, Any | Wages, DLA capital introduced, dividends, HMRC tax payments |
| **`REVERSECHARGES`** | Domestic Reverse Charge | 20.0% | `DIRECTCOSTS`, `EXPENSE` | HMRC CIS (Construction Industry Scheme) subcontractors |

---

## 3. Querying Tax Rates

Retrieve the exact active tax rates configured in the organization:

```http
GET https://api.xero.com/api.xro/2.0/TaxRates
Authorization: Bearer <TOKEN>
xero-tenant-id: <TENANT_ID>
Accept: application/json
```

**Response (excerpt):**
```json
{
  "TaxRates": [
    {
      "Name": "20% (VAT on Income)",
      "TaxType": "OUTPUT2",
      "Status": "ACTIVE",
      "EffectiveRate": 20.0000
    },
    {
      "Name": "20% (VAT on Expenses)",
      "TaxType": "INPUT2",
      "Status": "ACTIVE",
      "EffectiveRate": 20.0000
    },
    {
      "Name": "No VAT",
      "TaxType": "NONE",
      "Status": "ACTIVE",
      "EffectiveRate": 0.0000
    }
  ]
}
```

---

## 4. LineAmountTypes Configuration

Every invoice and bill must state how line amounts are interpreted:

- **`"Exclusive"`** (Recommended for UK B2B):  
  Line unit amounts are net of VAT. Xero automatically calculates 20% VAT on top:
  `LineAmount = 100.00`, `TaxAmount = 20.00`, `Total = 120.00`.
- **`"Inclusive"`** (Common for B2C / Retail):  
  Line unit amounts include VAT. Xero extracts the tax portion:
  `LineAmount = 120.00`, `TaxAmount = 20.00`, `Subtotal = 100.00`.
- **`"NoTax"`**:  
  Line items do not have VAT applied. Overrides all lines to `NONE`.
