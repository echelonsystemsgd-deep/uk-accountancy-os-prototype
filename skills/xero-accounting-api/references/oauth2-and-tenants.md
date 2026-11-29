# Xero Accounting API: OAuth 2.0 & Tenant Scoping

Xero uses OAuth 2.0 authentication with strict multi-tenant authorization.

---

## 1. Endpoints & Base URLs

| Resource | URL |
| :--- | :--- |
| **API Base URL** | `https://api.xero.com/api.xro/2.0` |
| **Identity / Token URL** | `https://identity.xero.com/connect/token` |
| **Authorization URL** | `https://login.xero.com/identity/connect/authorize` |
| **Connections Discovery** | `https://api.xero.com/connections` |
| **Revocation URL** | `https://identity.xero.com/connect/revocation` |

---

## 2. Mandatory Headers
Every request to the Xero Accounting API requires:

```http
Authorization: Bearer <ACCESS_TOKEN>
xero-tenant-id: <TENANT_UUID>
Accept: application/json
Content-Type: application/json
```

---

## 3. Discovering Available Tenants (`/connections`)

A single Xero login can be authorized to access multiple UK organizations. To retrieve the `xero-tenant-id`:

```http
GET https://api.xero.com/connections
Authorization: Bearer <ACCESS_TOKEN>
```

**Response:**
```json
[
  {
    "id": "e98e727e-8c3b-4882-9626-d1838cf41f82",
    "authEventId": "d169...",
    "tenantId": "2468abcd-1234-5678-90ef-123456789abc",
    "tenantType": "ORGANISATION",
    "tenantName": "Mercian Wealth Automation Ltd",
    "createdDateUtc": "2026-11-20T10:00:00Z"
  }
]
```
Extract `tenantId` (e.g. `2468abcd-...`) and pass it in the `xero-tenant-id` header on all subsequent calls.

---

## 4. Token Expiration & Rotation (Strict 30-Minute Life)

> **Important**:
> - Access tokens expire after **30 minutes (1,800 seconds)**.
> - Refresh tokens expire after **60 days**.
> - **Refresh Token Rotation**: Each time you refresh an access token, Xero returns a **brand new `refresh_token`**. The old refresh token enters a 30-minute grace window and will permanently expire. If you fail to persist the new refresh token, you will be locked out and required to re-authenticate the user.

### Refresh Request:
```http
POST https://identity.xero.com/connect/token
Authorization: Basic base64(CLIENT_ID:CLIENT_SECRET)
Content-Type: application/x-www-form-urlencoded

grant_type=refresh_token&refresh_token={CURRENT_REFRESH_TOKEN}
```

**Response:**
```json
{
  "access_token": "ey...",
  "expires_in": 1800,
  "token_type": "Bearer",
  "refresh_token": "def502...",
  "scope": "accounting.transactions accounting.settings openid profile email"
}
```

### Automatic Token Refresh Handler:
```javascript
export async function getValidXeroToken(tokenState, saveCallback) {
  const safetyBufferMs = 4 * 60 * 1000; // 4 minutes
  if (Date.now() < tokenState.expiresAt - safetyBufferMs) {
    return tokenState.accessToken;
  }

  const basicAuth = Buffer.from(`${tokenState.clientId}:${tokenState.clientSecret}`).toString('base64');
  const res = await fetch('https://identity.xero.com/connect/token', {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${basicAuth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: tokenState.refreshToken,
    }),
  });

  if (!res.ok) {
    throw new Error(`Xero token refresh failed (HTTP ${res.status}): ${await res.text()}`);
  }

  const data = await res.json();
  tokenState.accessToken = data.access_token;
  tokenState.refreshToken = data.refresh_token; // Crucial: Store new rotated refresh token
  tokenState.expiresAt = Date.now() + (data.expires_in * 1000);

  if (saveCallback) await saveCallback(tokenState);
  return tokenState.accessToken;
}
```
