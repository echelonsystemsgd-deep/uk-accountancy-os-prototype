# QuickBooks Online API: Supplier Bills & Purchases

Manage Suppliers (Vendors in QBO API), Bills, Purchases (cash/card expenses), and Attachments.

---

## 1. Supplier (Vendor) Operations

In the QuickBooks Online API, UK **Suppliers** are represented by the `Vendor` entity.

### Query Suppliers
```http
GET https://quickbooks.api.intuit.com/v3/company/{realmId}/query?query=SELECT * FROM Vendor WHERE Active = true&minorversion=75
```

### Create Supplier
```http
POST https://quickbooks.api.intuit.com/v3/company/{realmId}/vendor?minorversion=75
Content-Type: application/json
```

```json
{
  "DisplayName": "British Gas Business",
  "CompanyName": "British Gas Business",
  "PrimaryEmailAddr": {
    "Address": "support@britishgas.co.uk"
  },
  "CurrencyRef": {
    "value": "GBP"
  }
}
```

---

## 2. Creating a Supplier Bill (Accounts Payable)

A `Bill` increases Accounts Payable (Creditors) and records an expense line item.

```http
POST https://quickbooks.api.intuit.com/v3/company/{realmId}/bill?minorversion=75
Content-Type: application/json
```

**Payload:**
```json
{
  "VendorRef": {
    "value": "24",
    "name": "British Gas Business"
  },
  "DocNumber": "BG-INV-99481",
  "TxnDate": "2026-11-20",
  "DueDate": "2026-12-04",
  "GlobalTaxCalculation": "TaxExcluded",
  "Line": [
    {
      "Description": "Commercial Gas & Heating Maintenance - 14 High St Property",
      "Amount": 340.00,
      "DetailType": "AccountBasedExpenseLineDetail",
      "AccountBasedExpenseLineDetail": {
        "AccountRef": {
          "value": "65",
          "name": "Property Repairs & Maintenance"
        },
        "TaxCodeRef": {
          "value": "3"
        }
      }
    }
  ]
}
```

---

## 3. Creating an Instant Purchase (Card / Cash Expense)

When an expense has already been paid directly via bank or credit card (bypassing Accounts Payable):

```http
POST https://quickbooks.api.intuit.com/v3/company/{realmId}/purchase?minorversion=75
Content-Type: application/json
```

**Payload:**
```json
{
  "PaymentType": "CreditCard",
  "AccountRef": {
    "value": "35",
    "name": "Barclays Business Credit Card"
  },
  "EntityRef": {
    "value": "12",
    "name": "Anthropic Claude API",
    "type": "Vendor"
  },
  "TxnDate": "2026-11-28",
  "GlobalTaxCalculation": "TaxExcluded",
  "Line": [
    {
      "Amount": 185.00,
      "DetailType": "AccountBasedExpenseLineDetail",
      "AccountBasedExpenseLineDetail": {
        "AccountRef": {
          "value": "78",
          "name": "Software Subscriptions & API Infrastructure"
        },
        "TaxCodeRef": {
          "value": "8" 
        }
      }
    }
  ]
}
```

---

## 4. Attaching Receipts / PDFs (`Attachable` API)

Upload an invoice PDF or receipt image and attach it directly to a Bill:

```http
POST https://quickbooks.api.intuit.com/v3/company/{realmId}/upload?minorversion=75
Authorization: Bearer <TOKEN>
Content-Type: multipart/form-data; boundary=boundary_xyz
```

```text
--boundary_xyz
Content-Disposition: form-data; name="file_metadata_01"; filename="attachment.json"
Content-Type: application/json

{
  "AttachableRef": [
    {
      "EntityRef": {
        "type": "Bill",
        "value": "189"
      }
    }
  ],
  "FileName": "gas_bill_nov2026.pdf",
  "ContentType": "application/pdf"
}
--boundary_xyz
Content-Disposition: form-data; name="file_content_01"; filename="gas_bill_nov2026.pdf"
Content-Type: application/pdf

<BINARY PDF DATA>
--boundary_xyz--
```
QuickBooks stores the document in its secure document vault, visible directly within the user's QuickBooks transaction screen.
