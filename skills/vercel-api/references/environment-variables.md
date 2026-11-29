# Vercel REST API: Environment Variables (v9 & v10)

Manage encrypted environment variables across environments (`production`, `preview`, `development`).

## 1. List Environment Variables
```http
GET /v9/projects/{idOrName}/env?teamId={teamId}
```

**Response (excerpt):**
```json
{
  "envs": [
    {
      "id": "env_12345",
      "key": "DATABASE_URL",
      "value": "postgres://...",
      "type": "encrypted",
      "target": ["production", "preview", "development"],
      "createdAt": 1698765432100
    }
  ]
}
```

## 2. Create / Upsert Environment Variable
```http
POST /v10/projects/{idOrName}/env?teamId={teamId}&upsert=true
Content-Type: application/json
```

> **Pro-Tip:** Always include `?upsert=true` in automation scripts. If the key already exists, Vercel updates it instead of throwing `409 Conflict`.

**Payload:**
```json
{
  "key": "NEXT_PUBLIC_SUPABASE_URL",
  "value": "https://xyz.supabase.co",
  "type": "encrypted",
  "target": ["production", "preview", "development"]
}
```

### Targets:
- `"production"`: Production branch builds and domain visits.
- `"preview"`: Pull requests, Git preview branches.
- `"development"`: Downloaded via `vercel env pull` for local dev.

### Types:
- `"encrypted"`: Standard secret value (hidden in dashboard).
- `"plain"`: Public or non-sensitive configuration string.
- `"secret"`: Legacy Vercel secrets reference.

## 3. Update Existing Variable by ID
```http
PATCH /v9/projects/{idOrName}/env/{envId}?teamId={teamId}
Content-Type: application/json
```

**Payload:**
```json
{
  "value": "new_secret_value",
  "target": ["production"]
}
```

## 4. Delete Environment Variable
```http
DELETE /v9/projects/{idOrName}/env/{envId}?teamId={teamId}
```
Removes the specified variable completely from the project.
