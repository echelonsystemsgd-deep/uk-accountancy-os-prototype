# Vercel REST API: Custom Domains & DNS Records

Configure custom domains, verify ownership, and configure DNS records.

## 1. Add Domain to Project
```http
POST /v10/projects/{idOrName}/domains?teamId={teamId}
Content-Type: application/json
```

**Payload (Standard Domain):**
```json
{
  "name": "accounting.mercianwealth.com",
  "gitBranch": null
}
```

**Payload (Apex with www Redirect):**
```json
{
  "name": "mercianwealth.com",
  "redirect": "www.mercianwealth.com",
  "redirectStatusCode": 308
}
```

## 2. Get Project Domains & Verification Status
```http
GET /v9/projects/{idOrName}/domains?teamId={teamId}
```

**Response (excerpt):**
```json
{
  "domains": [
    {
      "name": "accounting.mercianwealth.com",
      "apexName": "mercianwealth.com",
      "projectId": "prj_...",
      "verified": false,
      "verification": [
        {
          "type": "CNAME",
          "domain": "accounting.mercianwealth.com",
          "value": "cname.vercel-dns.com",
          "reason": "MIME_MISMATCH"
        }
      ]
    }
  ]
}
```

## 3. Trigger Verification Check
After adding DNS records at your registrar/Cloudflare, ask Vercel to verify immediately:
```http
POST /v9/projects/{idOrName}/domains/{domain}/verify?teamId={teamId}
```

## 4. Remove Domain from Project
```http
DELETE /v9/projects/{idOrName}/domains/{domain}?teamId={teamId}
```

---

## 5. Global DNS Records (Nameserver-managed Domains)
If the domain is delegated to Vercel nameservers:

### List DNS Records
```http
GET /v4/domains/{domain}/records?teamId={teamId}
```

### Create DNS Record
```http
POST /v2/domains/{domain}/records?teamId={teamId}
Content-Type: application/json
```

**Payload (A Record):**
```json
{
  "name": "@",
  "type": "A",
  "value": "76.76.21.21",
  "ttl": 60
}
```

**Payload (CNAME Record):**
```json
{
  "name": "accounting",
  "type": "CNAME",
  "value": "cname.vercel-dns.com",
  "ttl": 60
}
```
