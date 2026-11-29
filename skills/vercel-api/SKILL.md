---
name: vercel-api
description: Master guide and operational toolkit for building, querying, managing, and automating Vercel platform resources via the Vercel REST API (v6/v9/v10/v13). Covers Projects, Deployments, Custom Domains, DNS Records, Environment Variables, and Team Scopes with zero errors.
---

# Vercel REST API

Master operational runbook and procedure for interacting with the Vercel REST API (`https://api.vercel.com`). Follow these instructions to inspect, create, configure, deploy, and verify Vercel resources reliably without permissions or schema errors.

---

## When using this skill:

1. **Verify Token & Team Context**:
   - Check for `VERCEL_TOKEN` (or `VERCEL_API_TOKEN`) in environment variables.
   - Determine if the user is operating under a Personal Account or a Vercel Team. If using a Team, **always append `?teamId=team_xxx` (or `?slug=xxx`)** to every API call. Without `teamId`, requests to team-owned projects will fail with `404 Not Found` or `403 Forbidden`.
   - Never expose the bearer token in frontend or public code.

2. **Check Relevant References & Tools**:
   - Authentication & Team Scoping: [authentication-and-teams.md](./references/authentication-and-teams.md)
   - Projects Management (v9): [projects-api.md](./references/projects-api.md)
   - Deployments v13 (Direct & Git-triggered): [deployments-api.md](./references/deployments-api.md)
   - Custom Domains & DNS Records: [domains-and-dns.md](./references/domains-and-dns.md)
   - Environment Variables (v10 with Upsert): [environment-variables.md](./references/environment-variables.md)
   - Rate Limits & Error Handling: [rate-limits-and-errors.md](./references/rate-limits-and-errors.md)
   - Reusable SDK Scripts: [vercel_client.mjs](./scripts/vercel_client.mjs) (Node.js) & [vercel_client.py](./scripts/vercel_client.py) (Python)

3. **Follow the Standard Workflow**:
   - **Step 1 - Authenticate & Discover Scope**: Call `GET /v2/user` or `GET /v2/teams` to confirm token validity and obtain the target `teamId`.
   - **Step 2 - Verify Target Project**: Call `GET /v9/projects/{idOrName}`. If missing, create via `POST /v9/projects` specifying `framework` (e.g. `nextjs`).
   - **Step 3 - Sync Environment Variables**: When setting secrets, use `POST /v10/projects/{idOrName}/env?upsert=true` with target scopes (`production`, `preview`, `development`).
   - **Step 4 - Deploy or Trigger Build**: For Git-connected projects, trigger a deployment via `POST /v13/deployments` with `gitSource` or deployment hooks. For direct file deployments, upload large assets via `POST /v2/files` first.
   - **Step 5 - Configure & Verify Domains**: Attach custom domains via `POST /v10/projects/{idOrName}/domains`, check DNS requirements, and verify with `POST /v9/projects/{idOrName}/domains/{domain}/verify`.

4. **Validate Results Before Finishing**:
   - Inspect deployment state (`READY`, `BUILDING`, `ERROR`, `CANCELED`). Do not mark complete until `readyState == "READY"` or the build URL is accessible.
   - Check domain verification status (`verified: true`). If false, output the exact required DNS A/CNAME records for the user.
   - Respect rate limits (`X-RateLimit-Remaining`). If throttled (HTTP 429), parse `X-RateLimit-Reset` and back off exponentially.

---

## Directory & Resource Map

```text
vercel-api/
├── SKILL.md                          # Main procedure & runbook (this file)
├── references/                       # Complete API specs, schemas & policies
│   ├── authentication-and-teams.md   # Bearer tokens, teamId scoping, permissions
│   ├── projects-api.md               # v9 Projects CRUD, frameworks, build commands
│   ├── deployments-api.md            # v13 Deployments, file manifest, build polling
│   ├── domains-and-dns.md            # Custom domains, CNAME verification, DNS records
│   ├── environment-variables.md      # v10 Env variables, encrypted types, targets
│   └── rate-limits-and-errors.md     # 429 limits, error codes, retry strategies
├── scripts/                          # Reusable production-ready clients & testing tools
│   ├── vercel_client.mjs             # Node.js ES Module client (zero dependencies)
│   ├── vercel_client.py              # Python 3 client (urllib standard library only)
│   ├── test_connection.mjs           # CLI script to test token, user, and teams
│   └── deploy_project.mjs            # CLI script to trigger or poll deployments
├── assets/                           # Reusable templates, schemas, and configurations
│   ├── .env.vercel.example           # Environment variables template
│   ├── sample_project_create.json    # Valid v9 Project creation payload
│   ├── sample_deployment_v13.json    # Valid v13 Deployment payload
│   └── sample_domain_create.json     # Valid v10 Domain attachment payload
└── agents/
    └── openai.yaml                   # Skill metadata definition
```
