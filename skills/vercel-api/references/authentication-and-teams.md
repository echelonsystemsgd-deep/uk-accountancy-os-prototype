# Vercel REST API: Authentication & Team Scoping

Base URL: `https://api.vercel.com`

## 1. Authentication Header
Every request to the Vercel REST API requires a Bearer token:

```http
Authorization: Bearer <VERCEL_TOKEN>
```

Tokens can be created in the Vercel Dashboard under **Account Settings > Tokens**.

## 2. Team Scoping (Critical)
In Vercel, projects and deployments often belong to a **Team**, not a personal user account.
If a resource belongs to a team, you **must** supply either `teamId` or `slug` as a query parameter on every request.

```http
GET https://api.vercel.com/v9/projects?teamId=team_xxxxxxxxxxxx
```

> **Warning:** If you omit `teamId` when requesting a team project, Vercel will return `404 Not Found` or `403 Forbidden` even if your token is completely valid.

## 3. Discovering User & Teams

### Get Authenticated User
```http
GET /v2/user
```
**Response (excerpt):**
```json
{
  "user": {
    "id": "aei1n2...",
    "email": "user@example.com",
    "username": "developer",
    "name": "Jane Doe"
  }
}
```

### List Teams Accessible by Token
```http
GET /v2/teams
```
**Response (excerpt):**
```json
{
  "teams": [
    {
      "id": "team_OFz7...",
      "slug": "mercian-wealth",
      "name": "Mercian Wealth Systems",
      "creatorId": "aei1n2..."
    }
  ]
}
```

## 4. Helper Function for Building URLs
Always pass parameters dynamically:

```javascript
function buildUrl(endpoint, params = {}) {
  const url = new URL(`https://api.vercel.com${endpoint}`);
  const teamId = process.env.VERCEL_TEAM_ID;
  if (teamId) url.searchParams.set('teamId', teamId);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, value);
    }
  }
  return url.toString();
}
```
