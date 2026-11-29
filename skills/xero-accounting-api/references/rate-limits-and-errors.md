# Xero Accounting API: Rate Limits & Error Codes

Throttling thresholds, retry backoffs, and error structures.

---

## 1. Rate Limit Thresholds

Xero enforces three concurrent layers of rate limiting per tenant:

| Limit Scope | Cap | Header Indicator |
| :--- | :--- | :--- |
| **Minute Limit** | **60 requests / minute** | `X-Rate-Limit-Problem: Minute` |
| **Daily Limit** | **5,000 requests / day** | `X-Rate-Limit-Problem: Day` |
| **Concurrent Limit** | **5 concurrent requests** | `X-Rate-Limit-Problem: Concurrent` |

When rate-limited, Xero responds with **HTTP 429 Too Many Requests** and returns the `Retry-After` header specifying the number of seconds to wait.

### Parsing `Retry-After`:
```javascript
if (response.status === 429) {
  const retryAfterSec = parseInt(response.headers.get('Retry-After') || '5', 10);
  console.warn(`[Xero 429] Rate limited. Backing off for ${retryAfterSec} seconds...`);
  await new Promise(r => setTimeout(r, (retryAfterSec + 1) * 1000));
}
```

---

## 2. Common Xero Validation Exceptions & Resolutions

Xero error responses adhere to the `ApiException` schema:

```json
{
  "ErrorNumber": 10,
  "Type": "ValidationException",
  "Message": "A validation exception occurred",
  "Elements": [
    {
      "ValidationErrors": [
        {
          "Message": "The TaxType code 'OUTPUT2' cannot be used with account code '400'."
        }
      ]
    }
  ]
}
```

### Critical Error Directory:

| Error Message / Code | Root Cause | Resolution |
| :--- | :--- | :--- |
| **`TaxType code cannot be used with account code 'XXX'`** | Output tax code (`OUTPUT2`) placed on an expense account, or input tax (`INPUT2`) placed on an income account. | Match tax codes to account class: `OUTPUT2` for Sales (200), `INPUT2` for Expenses (400). |
| **`The document total must be 0`** | Manual journal lines do not balance. | Ensure total positive line amounts (Debits) equal total negative line amounts (Credits). |
| **`Account code already exists`** | Attempting to create an account with a code already in use. | Choose another unique nominal code or update existing. |
| **`Contact name already exists`** | Creating a contact with an identical name. | Pass the existing `ContactID` or use a distinctive identifier. |
| **`Invoice not of valid status for modification`** | Attempting to edit an invoice in `AUTHORISED`, `PAID`, or `VOIDED` status. | Issue a Credit Note to adjust rather than editing directly. |
| **`HTTP 401 Unauthorized`** | Access token expired (> 30 minutes) or tenant revoked. | Automatically call token refresh endpoint with `refresh_token`. |
| **`HTTP 403 Forbidden`** | Missing or incorrect `xero-tenant-id` header. | Verify tenant ID against `GET /connections`. |

---

## 3. High-Performance Caching via `If-Modified-Since`

To avoid burning through the 5,000 daily request quota, pass the `If-Modified-Since` HTTP header:

```http
GET https://api.xero.com/api.xro/2.0/Invoices
Authorization: Bearer <TOKEN>
xero-tenant-id: <TENANT_ID>
If-Modified-Since: Sun, 29 Nov 2026 12:00:00 GMT
Accept: application/json
```
If no invoices have been altered since the timestamp, Xero returns **HTTP 304 Not Modified** with zero payload, consuming minimal API quota and sub-50ms execution.
