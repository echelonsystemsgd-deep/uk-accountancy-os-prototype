# Xero Accounting API: Batch Processing & Webhooks

Maximize throughput and receive real-time updates.

---

## 1. Batch Invoice & Bill Operations

Xero supports creating or updating up to **100 invoices/bills in a single request**:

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
      "Type": "ACCREC",
      "Contact": { "Name": "Client Alpha Ltd" },
      "Date": "2026-11-29",
      "LineAmountTypes": "Exclusive",
      "LineItems": [
        {
          "Description": "Monthly Retainer",
          "UnitAmount": 2000.00,
          "AccountCode": "200",
          "TaxType": "OUTPUT2"
        }
      ]
    },
    {
      "Type": "ACCREC",
      "Contact": { "Name": "Client Beta Ltd" },
      "Date": "2026-11-29",
      "LineAmountTypes": "Exclusive",
      "LineItems": [
        {
          "Description": "Monthly Retainer",
          "UnitAmount": 3000.00,
          "AccountCode": "200",
          "TaxType": "OUTPUT2"
        }
      ]
    }
  ]
}
```

### Invariant: Granular Error Reporting
Passing `?summarizeErrors=false` returns each invoice in the response array with its own `ValidationErrors` array if validation failed, allowing successful items to be processed and failures isolated.

---

## 2. Webhooks & Cryptographic Signature Verification

Xero dispatches real-time webhooks when Contacts, Invoices, or Payments change.

### Mandatory Headers Sent by Xero:
- `x-xero-signature`: Base64-encoded HMAC-SHA256 signature calculated over the raw request payload using your app's **Webhook Key**.

### Response SLA:
Your endpoint **must return HTTP 200 OK within 5 seconds**. If you fail to respond or return a non-200 code, Xero will back off and eventually disable the webhook subscription.

### Cryptographic Verification Algorithm (Node.js):
```javascript
import crypto from 'crypto';

export function verifyXeroWebhookSignature(rawBody, signatureHeader, webhookKey) {
  if (!signatureHeader || !webhookKey) return false;

  const hmac = crypto.createHmac('sha256', webhookKey);
  hmac.update(rawBody);
  const calculated = hmac.digest('base64');

  return crypto.timingSafeEqual(Buffer.from(calculated), Buffer.from(signatureHeader));
}
```

### Xero Webhook Event Payload:
```json
{
  "events": [
    {
      "resourceUrl": "https://api.xero.com/api.xro/2.0/Invoices/142a78b9-53e2-45e0-94d3-4a0e96035b80",
      "resourceId": "142a78b9-53e2-45e0-94d3-4a0e96035b80",
      "eventDateUtc": "2026-11-29T13:30:00.000Z",
      "eventType": "UPDATE",
      "eventCategory": "INVOICE",
      "tenantId": "2468abcd-1234-5678-90ef-123456789abc",
      "tenantType": "ORGANISATION"
    }
  ],
  "firstEventSequence": 1,
  "lastEventSequence": 1,
  "entropy": "XYZ123..."
}
```
*Note: Xero webhook payloads contain resource IDs only. Your worker must make a `GET` request to retrieve the full invoice or payment object.*
