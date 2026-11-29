# QuickBooks Online API: Batch Operations & Webhooks

Maximize throughput and receive real-time updates.

---

## 1. Batch API (`POST /v3/company/{realmId}/batch`)

The Batch endpoint allows bundling up to **30 independent operations** (creates, updates, deletes, queries) into a single HTTP request.

### Invariant: Partial Success Semantics
- Each item in a batch is evaluated **independently**.
- If Item 1 succeeds and Item 2 fails validation, Item 1 is committed. There is **no automatic rollback**.
- Match incoming items against outgoing items using `bId`.

### Batch Request Payload Example:
```json
{
  "BatchItemRequest": [
    {
      "bId": "req_cust_1",
      "operation": "create",
      "Customer": {
        "DisplayName": "Starlight Holdings SPV Ltd"
      }
    },
    {
      "bId": "req_inv_1",
      "operation": "create",
      "Invoice": {
        "CustomerRef": {
          "value": "15"
        },
        "GlobalTaxCalculation": "TaxExcluded",
        "Line": [
          {
            "Amount": 1200.00,
            "DetailType": "SalesItemLineDetail",
            "SalesItemLineDetail": {
              "ItemRef": { "value": "1" },
              "TaxCodeRef": { "value": "3" }
            }
          }
        ]
      }
    },
    {
      "bId": "req_query_tax",
      "Query": "SELECT * FROM TaxCode WHERE Active = true"
    }
  ]
}
```

### Batch Response Evaluation Pattern:
```javascript
export function processBatchResponse(response) {
  const results = { succeeded: [], failed: [] };

  for (const item of response.BatchItemResponse || []) {
    if (item.Fault) {
      results.failed.push({
        bId: item.bId,
        errors: item.Fault.Error,
      });
    } else {
      results.succeeded.push({
        bId: item.bId,
        entity: item,
      });
    }
  }

  return results;
}
```

---

## 2. Webhooks & Cryptographic Signature Verification

Intuit sends HTTP POST notifications when entities are created, updated, or deleted.

### Webhook Headers:
- `intuit-signature`: Base64-encoded HMAC-SHA256 signature calculated over the raw request payload using your app's **Verifier Token**.

### Security Requirement:
Always verify `intuit-signature` before processing the payload. Never accept webhooks without validating the cryptographic signature.

### Signature Verification Algorithm (Node.js):
```javascript
import crypto from 'crypto';

export function verifyIntuitWebhookSignature(rawPayload, signatureHeader, verifierToken) {
  if (!signatureHeader || !verifierToken) {
    return false;
  }

  const hash = crypto
    .createHmac('sha256', verifierToken)
    .update(rawPayload)
    .digest('base64');

  // Constant-time comparison to prevent timing attacks
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(signatureHeader));
}
```

### Webhook Payload Example:
```json
{
  "eventNotifications": [
    {
      "realmId": "1234567890",
      "dataChangeEvent": {
        "entities": [
          {
            "name": "Invoice",
            "id": "142",
            "operation": "Update",
            "lastUpdated": "2026-11-29T13:30:00Z"
          }
        ]
      }
    }
  ]
}
```
*Note: Intuit webhooks only send the `id` and `operation`. Your backend must fetch the full record using `GET /v3/company/{realmId}/invoice/{id}`.*
