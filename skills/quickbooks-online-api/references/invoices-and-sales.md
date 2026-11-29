# QuickBooks Online API: Sales Invoices & Customers

Manage Customers, Sales Invoices, Credit Notes, and PDF rendering.

---

## 1. Customer Operations

### Query Customers
```http
GET https://quickbooks.api.intuit.com/v3/company/{realmId}/query?query=SELECT * FROM Customer WHERE Active = true&minorversion=75
```

### Create a UK Customer
```http
POST https://quickbooks.api.intuit.com/v3/company/{realmId}/customer?minorversion=75
Content-Type: application/json
```

**Payload:**
```json
{
  "DisplayName": "Echelon Capital Ltd",
  "CompanyName": "Echelon Capital Ltd",
  "PrimaryEmailAddr": {
    "Address": "billing@echeloncapital.co.uk"
  },
  "BillAddr": {
    "Line1": "100 Innovation Way",
    "City": "Reading",
    "CountrySubDivisionCode": "Berkshire",
    "PostalCode": "RG1 1AX",
    "Country": "United Kingdom"
  },
  "CurrencyRef": {
    "value": "GBP"
  }
}
```

---

## 2. Creating an Invoice (UK VAT Compliant)

```http
POST https://quickbooks.api.intuit.com/v3/company/{realmId}/invoice?minorversion=75
Content-Type: application/json
```

**Payload:**
```json
{
  "DocNumber": "MWA-2026-001",
  "TxnDate": "2026-11-29",
  "DueDate": "2026-12-13",
  "CustomerRef": {
    "value": "15",
    "name": "Echelon Capital Ltd"
  },
  "GlobalTaxCalculation": "TaxExcluded",
  "CustomerMemo": {
    "value": "Payment terms: Net 14. Thank you for your business with Mercian Wealth Automation."
  },
  "BillEmail": {
    "Address": "billing@echeloncapital.co.uk"
  },
  "Line": [
    {
      "Description": "AI Automation Infrastructure Build & Workflow Architecture",
      "Amount": 4500.00,
      "DetailType": "SalesItemLineDetail",
      "SalesItemLineDetail": {
        "ItemRef": {
          "value": "2",
          "name": "Consulting Services"
        },
        "UnitPrice": 4500.00,
        "Qty": 1,
        "TaxCodeRef": {
          "value": "3"
        }
      }
    },
    {
      "Amount": 4500.00,
      "DetailType": "SubTotalLineDetail",
      "SubTotalLineDetail": {}
    }
  ]
}
```

**Key Points:**
- `DocNumber`: Your custom invoice reference. If omitted, QuickBooks auto-sequences.
- `TaxCodeRef.value`: Internal ID for Standard 20% VAT.
- `SubTotalLineDetail`: Recommended line at the bottom calculating the net subtotal before tax.

---

## 3. Updating an Existing Invoice
Updates require `Id` and current `SyncToken`:

```http
POST https://quickbooks.api.intuit.com/v3/company/{realmId}/invoice?minorversion=75
Content-Type: application/json
```

```json
{
  "Id": "142",
  "SyncToken": "1",
  "sparse": true,
  "CustomerMemo": {
    "value": "Updated note: Payment overdue."
  }
}
```
Setting `"sparse": true` ensures fields not included in the payload are not wiped out.

---

## 4. Sending & Downloading Invoice PDFs

### Send Invoice via QuickBooks Email Service
```http
POST https://quickbooks.api.intuit.com/v3/company/{realmId}/invoice/{id}/send?sendTo=client@example.com&minorversion=75
```

### Download Official Vector PDF
```http
GET https://quickbooks.api.intuit.com/v3/company/{realmId}/invoice/{id}/pdf?minorversion=75
Accept: application/pdf
```
Returns binary PDF stream formatted according to the company's QuickBooks template.

---

## 5. Deleting / Voiding an Invoice

### Void Invoice (Preserves audit trail - Recommended):
```http
POST https://quickbooks.api.intuit.com/v3/company/{realmId}/invoice?operation=void&minorversion=75
Content-Type: application/json

{
  "Id": "142",
  "SyncToken": "2"
}
```

### Delete Invoice (Completely removes entity):
```http
POST https://quickbooks.api.intuit.com/v3/company/{realmId}/invoice?operation=delete&minorversion=75
Content-Type: application/json

{
  "Id": "142",
  "SyncToken": "2"
}
```
