# Vercel REST API: Rate Limits & Error Handling

## 1. Rate Limit Headers
Vercel returns rate limit information on every response header:

| Header | Description |
| :--- | :--- |
| `x-ratelimit-limit` | Total number of requests allowed in window |
| `x-ratelimit-remaining` | Number of requests remaining in current window |
| `x-ratelimit-reset` | Unix timestamp (in seconds) when window resets |

When rate-limited, Vercel responds with **HTTP 429 Too Many Requests**:
```json
{
  "error": {
    "code": "rate_limited",
    "message": "Rate limit exceeded. Please try again in 45 seconds."
  }
}
```

## 2. Common HTTP Error Codes

| Status | Code | Cause | Resolution |
| :--- | :--- | :--- | :--- |
| `400` | `bad_request` | Missing required payload field (e.g. `name`). | Check JSON schema against reference. |
| `401` | `unauthorized` | Token invalid, missing, or revoked. | Verify `Authorization: Bearer <token>` in headers. |
| `403` | `forbidden` | Token lacks permissions or missing `teamId`. | Ensure `?teamId={id}` is appended to URL. |
| `404` | `not_found` | Project or deployment not found in scope. | Verify resource ID and team context. |
| `409` | `conflict` | Resource already exists (e.g. duplicate env var or domain). | Use `?upsert=true` or delete existing first. |
| `429` | `rate_limited` | Exceeded velocity quotas. | Wait until `x-ratelimit-reset` with jittered backoff. |

## 3. Resilient Fetch Wrapper Pattern (Node.js)
```javascript
async function resilientVercelFetch(url, options = {}, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    const res = await fetch(url, options);
    
    if (res.status === 429) {
      const reset = res.headers.get('x-ratelimit-reset');
      const waitMs = reset ? (parseInt(reset, 10) * 1000 - Date.now()) + 1000 : 5000 * attempt;
      console.warn(`[Vercel API 429] Rate limited. Backing off for ${waitMs}ms...`);
      await new Promise(r => setTimeout(r, Math.max(1000, waitMs)));
      continue;
    }
    
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      const err = new Error(errorData.error?.message || `HTTP ${res.status}: ${res.statusText}`);
      err.status = res.status;
      err.code = errorData.error?.code;
      throw err;
    }
    
    return await res.json();
  }
  throw new Error(`Max retries (${retries}) exceeded for Vercel API call.`);
}
```
