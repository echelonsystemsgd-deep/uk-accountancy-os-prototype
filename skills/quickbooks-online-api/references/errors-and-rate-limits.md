# QuickBooks Online API: Errors & Rate Limit Handling

Production reference for Intuit error fault structures, HTTP status codes, and velocity limits.

---

## 1. Rate Limits & Concurrency Constraints

QuickBooks enforces strict concurrency and velocity throttling:

| Limit Scope | Cap | Action Upon Exceeding |
| :--- | :--- | :--- |
| **Request Velocity** | **500 requests / minute** per realmId | Returns `HTTP 429 Too Many Requests` |
| **Concurrent Requests** | **10 concurrent calls** per realmId | Connection queued or rejected |
| **Batch Size** | **30 operations** per batch request | Rejects payload if `BatchItemRequest` > 30 |

### Exponential Backoff Handling:
```javascript
async function backoffWait(attempt) {
  const baseMs = 1500;
  const jitter = Math.random() * 500;
  const delay = Math.min(30000, Math.pow(2, attempt) * baseMs + jitter);
  await new Promise(r => setTimeout(r, delay));
}
```

---

## 2. Common Intuit Error Codes & Resolutions

Intuit error responses always adhere to the `Fault` schema:

```json
{
  "Fault": {
    "Error": [
      {
        "Message": "Error message summary",
        "Detail": "Detailed description of the validation failure",
        "code": "5010",
        "element": "SyncToken"
      }
    ],
    "type": "ValidationFault"
  }
}
```

### Critical Error Code Directory:

| Code | Fault Name | Root Cause | Exact Resolution |
| :--- | :--- | :--- | :--- |
| **`5010`** | `Stale Object Error` | The entity's `SyncToken` provided does not match the current database state (another user/process modified it). | Re-fetch entity (`GET /entity/{id}`), extract latest `SyncToken`, re-apply your diff, and re-submit. |
| **`6000`** | `Business Validation Error` | Missing UK VAT code, unbalanced journal entry, or invalid transaction date. | Check line `TaxCodeRef`, ensure $\sum \text{Debits} == \sum \text{Credits}$, verify customer currency. |
| **`6240`** | `Duplicate Name Exists` | Attempting to create an Account, Customer, or Vendor with a `DisplayName` that already exists. | Append a distinct suffix, or query existing record by name to update rather than insert. |
| **`2040`** | `Missing Parameter` | Required field missing (e.g., `CustomerRef` on an Invoice, or `AccountRef` on an expense line). | Populate the missing reference object. |
| **`3200`** | `Token Expired` | OAuth 2.0 access token has expired (after 60 minutes). | Automatically call the refresh token endpoint and retry request. |
| **`401`** | `Unauthorized` | Invalid client credentials, revoked refresh token, or signature mismatch. | Prompt user to reconnect their QuickBooks account. |
| **`403`** | `Forbidden` | App lacks permission for requested scope or company file subscription lapsed. | Verify scopes in Intuit Developer portal. |

---

## 3. Resilient API Execution Template

```javascript
export async function executeWithRetry(apiFn, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await apiFn();
    } catch (err) {
      // Check for token expiration
      if (err.status === 401 || err.code === '3200') {
        console.warn('[QBO] Token expired. Refreshing token...');
        await qboClient.refreshToken();
        return await apiFn();
      }

      // Check for rate throttling
      if (err.status === 429) {
        console.warn(`[QBO 429] Velocity throttled. Retrying attempt ${attempt}/${maxRetries}...`);
        await backoffWait(attempt);
        continue;
      }

      // Check for Stale Object Error
      if (err.code === '5010') {
        console.warn('[QBO 5010] Stale object detected. Must re-fetch entity and update SyncToken.');
        throw err;
      }

      if (attempt === maxRetries) throw err;
      await backoffWait(attempt);
    }
  }
}
```
