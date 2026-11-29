# Vercel REST API: Projects Management (v9)

Manage projects, build commands, framework definitions, and root directories.

## 1. List Projects
```http
GET /v9/projects?teamId={teamId}&limit={limit}
```

**Parameters:**
- `limit` (optional): Default 20, max 100.
- `search` (optional): Filter projects by name keyword.
- `from` (optional): Timestamp pagination cursor.

## 2. Get a Specific Project
```http
GET /v9/projects/{idOrName}?teamId={teamId}
```
Returns project settings, connected Git repository, linked domains, and framework configurations.

## 3. Create a Project
```http
POST /v9/projects?teamId={teamId}
Content-Type: application/json
```

**Payload:**
```json
{
  "name": "mercian-wealth-accounting",
  "framework": "nextjs",
  "buildCommand": "npm run build",
  "outputDirectory": null,
  "rootDirectory": null,
  "nodeVersion": "20.x",
  "publicSource": false
}
```

### Supported Framework Slugs:
- `nextjs`
- `vite`
- `remix`
- `astro`
- `svelte`
- `nuxt`
- `gatsby`
- `null` (Static / generic Node)

## 4. Update Project Settings
```http
PATCH /v9/projects/{idOrName}?teamId={teamId}
Content-Type: application/json
```

**Payload (Update build settings):**
```json
{
  "buildCommand": "next build",
  "installCommand": "npm install --legacy-peer-deps",
  "nodeVersion": "20.x"
}
```

## 5. Delete a Project
```http
DELETE /v9/projects/{idOrName}?teamId={teamId}
```
Permanently deletes the project and all associated deployments.
