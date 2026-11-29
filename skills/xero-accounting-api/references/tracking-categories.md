# Xero Accounting API: Tracking Categories (SPVs & Cost Centres)

Tracking categories in Xero provide multi-dimensional accounting without cluttering the Chart of Accounts.

---

## 1. Why Tracking Categories Are Critical for SPVs & Agencies

1. **Property Investment SPVs (`Sukhpreet Kaur Legacy Wealth Ltd`):**  
   Track performance on a per-property basis (e.g. *14 High Street*, *Flat 3 Westgate*, *28 Victoria Road*). Yields individual property Profit & Loss statements while maintaining a consolidated statutory ledger.
2. **Trading & Automation Agencies (`Mercian Wealth Automation`):**  
   Track profitability per project or client retainer division.

---

## 2. Querying Tracking Categories & Options

```http
GET https://api.xero.com/api.xro/2.0/TrackingCategories
Authorization: Bearer <TOKEN>
xero-tenant-id: <TENANT_ID>
Accept: application/json
```

**Response (excerpt):**
```json
{
  "TrackingCategories": [
    {
      "TrackingCategoryID": "757041f0-4560-4966-ba39-81bc7e163b4f",
      "Name": "Property Portfolio",
      "Status": "ACTIVE",
      "Options": [
        {
          "TrackingOptionID": "e1f18544-77e4-443b-a62f-0c4a45a67f10",
          "Name": "14 High Street SPV",
          "Status": "ACTIVE"
        },
        {
          "TrackingOptionID": "9a38f421-2e55-4673-9a3b-2877b1029e21",
          "Name": "Flat 3 Victoria Court",
          "Status": "ACTIVE"
        }
      ]
    }
  ]
}
```

---

## 3. Creating a Tracking Option (Adding a Property)

```http
POST https://api.xero.com/api.xro/2.0/TrackingCategories/{TrackingCategoryID}/Options
Authorization: Bearer <TOKEN>
xero-tenant-id: <TENANT_ID>
Content-Type: application/json
```

**Payload:**
```json
{
  "Name": "22 Queen Street HMO",
  "Status": "ACTIVE"
}
```

---

## 4. Applying Tracking Categories to Transaction Lines

Attach the tracking option to an Invoice, Bill, or Bank Transaction line:

```json
{
  "Description": "Emergency Boiler Repair - 14 High Street",
  "Quantity": 1.0,
  "UnitAmount": 420.00,
  "AccountCode": "420",
  "TaxType": "INPUT2",
  "Tracking": [
    {
      "TrackingCategoryID": "757041f0-4560-4966-ba39-81bc7e163b4f",
      "Name": "Property Portfolio",
      "Option": "14 High Street SPV"
    }
  ]
}
```
In Xero reports, you can now filter the entire Profit & Loss statement to show only *14 High Street SPV* performance.
