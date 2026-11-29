# QuickBooks Online API: OAuth 2.0 & Token Lifecycle

Intuit enforces OAuth 2.0 authentication across all REST v3 API endpoints.

---

## 1. OAuth 2.0 Endpoints & Base URLs

| Resource | Sandbox | Production |
| :--- | :--- | :--- |
| **Accounting API Base** | `https://sandbox-quickbooks.api.intuit.com/v3/company` | `https://quickbooks.api.intuit.com/v3/company` |
| **Authorization URL** | `https://appcenter.intuit.com/connect/oauth2` | `https://appcenter.intuit.com/connect/oauth2` |
| **Token Exchange URL** | `https://oauth.platform.intuit.com/oauth/v1/tokens/bearer` | `https://oauth.platform.intuit.com/oauth/v1/tokens/bearer` |
| **OpenID Discovery** | `https://developer.api.intuit.com/.well-known/openid_sandbox_configuration` | `https://developer.api.intuit.com/.well-known/openid_configuration` |

---

## 2. Authorization URL Construction

Redirect the user to Intuit to grant permission:

```text
https://appcenter.intuit.com/connect/oauth2?client_id={CLIENT_ID}&response_type=code&scope=com.intuit.quickbooks.accounting&redirect_uri={ENCODED_REDIRECT_URI}&state={CSRF_STATE}
```

### Key Scopes:
- `com.intuit.quickbooks.accounting`: Full read/write access to company financial records.
- `com.intuit.quickbooks.payment`: QuickBooks Payments API.
- `openid profile email`: Identity and user profile verification.

---

## 3. Exchanging Authorization Code for Tokens

Upon callback, Intuit returns `code`, `state`, and `realmId` (Company ID) in the URL query string:

```http
POST https://oauth.platform.intuit.com/oauth/v1/tokens/bearer
Authorization: Basic base64(CLIENT_ID:CLIENT_SECRET)
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code&code={AUTH_CODE}&redirect_uri={REDIRECT_URI}
```

**Token Response:**
```json
{
  "access_token": "eyJlbmMi...",
  "refresh_token": "AB1169...",
  "token_type": "bearer",
  "expires_in": 3600,
  "x_refresh_token_expires_in": 8726400
}
```

- `expires_in`: **3600 seconds (60 minutes)**.
- `x_refresh_token_expires_in`: **8726400 seconds (~101 days)**.

---

## 4. Refresh Token Rotation (Critical)

> **Important**: Whenever you refresh an access token, Intuit may issue a **new** `refresh_token`. Your storage layer must always overwrite the old refresh token with the newly returned one, or subsequent refreshes will fail with `invalid_grant`.

```http
POST https://oauth.platform.intuit.com/oauth/v1/tokens/bearer
Authorization: Basic base64(CLIENT_ID:CLIENT_SECRET)
Content-Type: application/x-www-form-urlencoded

grant_type=refresh_token&refresh_token={CURRENT_REFRESH_TOKEN}
```

### Automatic Refresh Algorithm:
```javascript
async function getValidAccessToken(tokenStore) {
  const safetyBufferMs = 5 * 60 * 1000; // 5 minutes before expiry
  if (Date.now() < tokenStore.expiresAt - safetyBufferMs) {
    return tokenStore.accessToken;
  }

  // Refresh required
  const basicAuth = Buffer.from(`${tokenStore.clientId}:${tokenStore.clientSecret}`).toString('base64');
  const res = await fetch('https://oauth.platform.intuit.com/oauth/v1/tokens/bearer', {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${basicAuth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: tokenStore.refreshToken,
    }),
  });

  if (!res.ok) {
    throw new Error(`Token refresh failed: ${res.statusText}`);
  }

  const data = await res.json();
  tokenStore.accessToken = data.access_token;
  tokenStore.refreshToken = data.refresh_token; // Always persist updated refresh token
  tokenStore.expiresAt = Date.now() + (data.expires_in * 1000);
  await saveTokenStore(tokenStore);

  return tokenStore.accessToken;
}
```
