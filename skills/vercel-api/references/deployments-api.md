# Vercel REST API: Deployments (v6 & v13)

Create, inspect, poll, and cancel deployments.

## 1. Create a Deployment (v13)
```http
POST /v13/deployments?teamId={teamId}&forceNew=1
Content-Type: application/json
```

### Direct File Upload Deployment
For small bundles or static manifests:

```json
{
  "name": "mercian-wealth-accounting",
  "project": "mercian-wealth-accounting",
  "target": "production",
  "files": [
    {
      "file": "index.html",
      "data": "<!DOCTYPE html><html><body><h1>Mercian Wealth</h1></body></html>"
    },
    {
      "file": "package.json",
      "data": "{\"name\":\"mw-app\",\"scripts\":{\"build\":\"echo build\"}}"
    }
  ],
  "projectSettings": {
    "framework": "nextjs"
  }
}
```

### SHA Checksum Method (Recommended for Larger Files)
1. Hash file contents with SHA-1.
2. Upload missing files via `POST /v2/files` with `x-now-digest: <sha1>` header.
3. Pass list of `{ "file": "app/page.tsx", "sha": "..." }` in `files` array.

### Git-Connected Deployment
Trigger a deployment from a connected Git repo:
```json
{
  "name": "mercian-wealth-accounting",
  "gitSource": {
    "type": "github",
    "repo": "echelonsystemsgd-deep/uk-accountancy-os-prototype",
    "ref": "main"
  },
  "target": "production"
}
```

## 2. Get Deployment Status
```http
GET /v13/deployments/{idOrUrl}?teamId={teamId}
```

**Key Response Properties:**
- `readyState`:
  - `INITIALIZING` - Build queued.
  - `ANALYZING` - Inspecting repo/files.
  - `BUILDING` - Building assets.
  - `DEPLOYING` - Moving to edge network.
  - `READY` - Deployment succeeded and live.
  - `ERROR` - Build failed. Check `errorMessage`.
  - `CANCELED` - Canceled by user.
- `url`: Auto-generated Vercel preview domain (e.g. `mw-accounting-abc123.vercel.app`).
- `inspectorUrl`: Web dashboard link to view real-time build logs.

## 3. List Deployments
```http
GET /v6/deployments?projectId={projectId}&teamId={teamId}&limit=20
```

## 4. Cancel a Deployment
```http
POST /v13/deployments/{id}/cancel?teamId={teamId}
```

## 5. Polling for Completion (Pattern)
```javascript
async function waitForDeployment(client, deploymentId, timeoutMs = 300000) {
  const startTime = Date.now();
  while (Date.now() - startTime < timeoutMs) {
    const deployment = await client.getDeployment(deploymentId);
    if (deployment.readyState === 'READY') {
      return deployment;
    }
    if (deployment.readyState === 'ERROR' || deployment.readyState === 'CANCELED') {
      throw new Error(`Deployment failed with status: ${deployment.readyState}`);
    }
    await new Promise(r => setTimeout(r, 4000));
  }
  throw new Error('Deployment polling timed out.');
}
```
