# Xero Accounting API: Supplier Bills (`ACCPAY`)

Manage Accounts Payable (`ACCPAY`), supplier receipts, and document attachments.

---

## 1. Creating a Supplier Bill (`ACCPAY`)

A supplier bill represents incoming liabilities (money owed to vendors).

```http
POST https://api.xero.com/api.xro/2.0/Invoices?summarizeErrors=false
Authorization: Bearer <TOKEN>
xero-tenant-id: <TENANT_ID>
Content-Type: application/json
```

**Payload:**
```json
{
  "Invoices": [
    {
      "Type": "ACCPAY",
      "Contact": {
        "Name": "OpenAI Ireland Ltd",
        "EmailAddress": "invoicing@openai.com"
      },
      "InvoiceNumber": "OPENAI-INV-88319",
      "Date": "2026-11-20",
      "DueDate": "2026-12-04",
      "LineAmountTypes": "Exclusive",
      "Status": "AUTHORISED",
      "CurrencyCode": "GBP",
      "LineItems": [
        {
          "Description": "API Infrastructure Consumption - GPT-4o Token Usage",
          "Quantity": 1.0,
          "UnitAmount": 650.00,
          "AccountCode": "415",
          "TaxType": "INPUT2"
        }
      ]
    }
  ]
}
```

### Key Differences from `ACCREC`:
- `Type`: `"ACCPAY"` (Accounts Payable).
- `AccountCode`: Must belong to an Expense or Asset nominal class (e.g., `415 Software & AI Infrastructure`).
- `TaxType`: Must be an input tax rate (e.g., `INPUT2`, `RRINPUT`, `EXEMPTEXPENSES`, or `ZERORATEDINPUT`).

---

## 2. Attaching Receipts / PDFs to Bills (`Attachments` API)

Upload a physical receipt or supplier PDF and attach it directly to the bill:

```http
POST https://api.xero.com/api.xro/2.0/Invoices/{InvoiceID}/Attachments/{filename.pdf}
Authorization: Bearer <TOKEN>
xero-tenant-id: <TENANT_ID>
Content-Type: application/pdf

<RAW BINARY PDF FILE BYTES>
```

**Response (excerpt):**
```json
{
  "Attachments": [
    {
      "AttachmentID": "c2b0c5a2-3f28-48dc-9d41-e4070776b25f",
      "FileName": "openai_invoice_nov2026.pdf",
      "Url": "https://api.xero.com/api.xro/2.0/Invoices/.../Attachments/openai_invoice_nov2026.pdf",
      "MimeType": "application/pdf",
      "ContentLength": 184520
    }
  ]
}
```
The attachment appears directly in the Xero web app beside the supplier bill.
