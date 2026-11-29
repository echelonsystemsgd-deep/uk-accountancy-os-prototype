# QuickBooks Online API: Intuit Query Language (IQL) & CDC

The Query and Change Data Capture (CDC) APIs provide search, pagination, and incremental data synchronization.

---

## 1. Intuit Query Language (IQL) Syntax

QuickBooks Online uses a SQL-92 inspired query language.

```http
GET https://quickbooks.api.intuit.com/v3/company/{realmId}/query?query={ENCODED_IQL}&minorversion=75
```

### Critical Syntax Rules:
1. **Single Quotes Only**: String values **must** use single quotes (`'...'`). Using double quotes (`"..."`) throws a syntax error.
2. **Escaping**: To escape a single quote in a string literal, double it (e.g. `'O''Reilly Media'`).
3. **Case Sensitivity**: Field names in the `SELECT` and `WHERE` clauses are case-sensitive (e.g. `MetaData.CreateTime`).
4. **Dates**: Use ISO 8601 string format: `'YYYY-MM-DD'` or `'YYYY-MM-DDTHH:MM:SSZ'`.

---

## 2. Common Query Patterns

### Filtering Open Invoices
```sql
SELECT * FROM Invoice WHERE Balance > '0' ORDERBY DueDate ASC MAXRESULTS 100 STARTPOSITION 1
```

### Finding Customer by Display Name
```sql
SELECT * FROM Customer WHERE DisplayName = 'Mercian Wealth Automation'
```

### Querying Unreconciled Bank Transactions
```sql
SELECT * FROM Purchase WHERE AccountRef = '35' AND TxnDate >= '2026-11-01' MAXRESULTS 500
```

### Counting Total Entities
```sql
SELECT count(*) FROM Invoice
```
**Response:**
```json
{
  "QueryResponse": {
    "totalCount": 348
  }
}
```

---

## 3. Pagination Engine (Handling > 1,000 Records)

QuickBooks enforces a maximum `MAXRESULTS` of **1,000 records** per request.
To fetch large datasets without missing records:

```javascript
export async function queryAll(qboClient, selectQuery) {
  let startPosition = 1;
  const maxResults = 500;
  let allRecords = [];

  while (true) {
    const paginatedQuery = `${selectQuery} STARTPOSITION ${startPosition} MAXRESULTS ${maxResults}`;
    const res = await qboClient.query(paginatedQuery);
    
    // Extract first entity array from QueryResponse
    const entityKey = Object.keys(res.QueryResponse || {}).find(k => k !== 'startPosition' && k !== 'maxResults');
    const records = entityKey ? res.QueryResponse[entityKey] : [];

    if (!records || records.length === 0) {
      break;
    }

    allRecords = allRecords.concat(records);
    if (records.length < maxResults) {
      break;
    }
    startPosition += records.length;
  }

  return allRecords;
}
```

---

## 4. Change Data Capture (CDC API)

The CDC API returns all records created, updated, or deleted across multiple entity types since a specific timestamp:

```http
GET https://quickbooks.api.intuit.com/v3/company/{realmId}/cdc?entities=Invoice,Bill,Payment,Customer&changedSince=2026-11-20T00:00:00Z&minorversion=75
```

**Response (excerpt):**
```json
{
  "CDCResponse": [
    {
      "QueryResponse": [
        {
          "Invoice": [
            {
              "Id": "142",
              "SyncToken": "3",
              "status": "Deleted"
            }
          ]
        }
      ]
    }
  ]
}
```
Ideal for syncing local PostgreSQL databases with QuickBooks updates without polling full tables.
