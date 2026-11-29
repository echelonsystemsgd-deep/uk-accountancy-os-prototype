# QuickBooks Online API: UK VAT & HMRC Tax Architecture

In UK QuickBooks Online, tax is fundamentally different from US Sales Tax. UK businesses are subject to **HM Revenue & Customs (HMRC) Value Added Tax (VAT)** and Making Tax Digital (MTD) rules.

---

## 1. The Error 6000 Prevention Rule
If an API client submits an Invoice or Bill to a UK QuickBooks company without setting VAT, QuickBooks rejects it immediately:

```json
{
  "Fault": {
    "Error": [
      {
        "Message": "A business validation error has occurred while processing your request",
        "Detail": "Business Validation Error: Make sure all your transactions have a VAT rate before you save.",
        "code": "6000",
        "element": "Line"
      }
    ],
    "type": "ValidationFault"
  }
}
```

### Mandatory Requirements for UK Transactions:
1. Include `GlobalTaxCalculation` on the transaction header:
   - `"TaxExcluded"`: Line amount is net of VAT; VAT is added on top.
   - `"TaxInclusive"`: Line amount already contains VAT.
   - `"NotApplicable"`: For non-VAT-registered entities or out-of-scope transactions.
2. Every item or account line **must specify `TaxCodeRef`**:
   ```json
   "TaxCodeRef": {
     "value": "3"
   }
   ```
3. Set `minorversion=75` (or higher) in request parameters.

---

## 2. Standard UK VAT Codes & Querying

Never guess or hardcode tax code IDs. Each QuickBooks UK company assigns internal sequential IDs (e.g. `3`, `4`, `12`) to tax codes.

### Querying All Active Tax Codes:
```http
GET https://quickbooks.api.intuit.com/v3/company/{realmId}/query?query=SELECT * FROM TaxCode WHERE Active = true&minorversion=75
```

### Standard HMRC VAT Categories in QuickBooks UK:

| Code Name | Typical Description | Rate | Common UK Usages |
| :--- | :--- | :--- | :--- |
| **20.0% S** | Standard Rate | 20% | Professional services, software, contracting, legal |
| **5.0% R** | Reduced Rate | 5% | Residential energy, certain building alterations |
| **0.0% Z** | Zero Rate | 0% | Books, public transport, new residential construction |
| **Exempt** | VAT Exempt | 0% | Financial services, residential rent, health |
| **No VAT** | Out of Scope | 0% | Wages, dividends, internal DLA transfers, rates |
| **RC CIS** | Construction Reverse Charge | 20% | Subcontractors under HMRC Construction Industry Scheme |
| **RC SG** | Reverse Charge Services/Goods | 20% | B2B Cross-border software services (e.g. AWS, OpenAI) |

---

## 3. Resolving Tax Codes Programmatically

Build an in-memory tax code resolver:

```javascript
export async function getUKTaxCodeMap(qboClient) {
  const res = await qboClient.query("SELECT * FROM TaxCode WHERE Active = true");
  const taxCodes = res.QueryResponse?.TaxCode || [];

  const map = {
    standard: null,
    reduced: null,
    zero: null,
    exempt: null,
    outOfScope: null,
    reverseCharge: null,
  };

  for (const tc of taxCodes) {
    const name = tc.Name?.toUpperCase() || '';
    const desc = tc.Description?.toUpperCase() || '';

    if (name.includes('20.0%') || name.includes('STANDARD') || name === '20.0% S') {
      map.standard = tc.Id;
    } else if (name.includes('5.0%') || name.includes('REDUCED') || name === '5.0% R') {
      map.reduced = tc.Id;
    } else if (name.includes('0.0%') || name.includes('ZERO') || name === '0.0% Z') {
      map.zero = tc.Id;
    } else if (name.includes('EXEMPT')) {
      map.exempt = tc.Id;
    } else if (name.includes('NO VAT') || name.includes('OUT OF SCOPE')) {
      map.outOfScope = tc.Id;
    } else if (name.includes('RC') || name.includes('REVERSE CHARGE')) {
      map.reverseCharge = tc.Id;
    }
  }

  return map;
}
```

---

## 4. Line Item Tax Specification in UK Invoices

```json
{
  "CustomerRef": {
    "value": "12"
  },
  "GlobalTaxCalculation": "TaxExcluded",
  "Line": [
    {
      "Amount": 1000.00,
      "DetailType": "SalesItemLineDetail",
      "SalesItemLineDetail": {
        "ItemRef": {
          "value": "1",
          "name": "Services"
        },
        "UnitPrice": 1000.00,
        "Qty": 1,
        "TaxCodeRef": {
          "value": "3"
        }
      }
    }
  ],
  "TxnTaxDetail": {
    "TotalTax": 200.00
  }
}
```
QuickBooks will automatically compute net, tax, and gross total (`£1,200.00`) and post the VAT portion to **Box 1 of the MTD VAT Return**.
