/**
 * Production QuickBooks Online (QBO) REST API Client (Node.js / ES Module)
 * Specially engineered for UK Edition (HMRC VAT), OAuth 2.0, and Double-Entry Ledgers.
 * Zero external dependencies.
 */

export class QuickBooksClient {
  constructor({
    clientId = process.env.QBO_CLIENT_ID,
    clientSecret = process.env.QBO_CLIENT_SECRET,
    realmId = process.env.QBO_REALM_ID,
    accessToken = process.env.QBO_ACCESS_TOKEN,
    refreshToken = process.env.QBO_REFRESH_TOKEN,
    environment = process.env.QBO_ENVIRONMENT || 'production', // 'sandbox' | 'production'
    minorversion = '75',
  } = {}) {
    if (!realmId) throw new Error('QBO_REALM_ID is required.');
    this.clientId = clientId;
    this.clientSecret = clientSecret;
    this.realmId = realmId;
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    this.environment = environment;
    this.minorversion = minorversion;

    this.baseUrl =
      environment === 'sandbox'
        ? 'https://sandbox-quickbooks.api.intuit.com'
        : 'https://quickbooks.api.intuit.com';
    this.tokenUrl = 'https://oauth.platform.intuit.com/oauth/v1/tokens/bearer';

    this.taxCodeCache = null;
  }

  /**
   * Refresh OAuth 2.0 token
   */
  async refreshAccessToken() {
    if (!this.clientId || !this.clientSecret || !this.refreshToken) {
      throw new Error('Cannot refresh token: QBO_CLIENT_ID, QBO_CLIENT_SECRET, and QBO_REFRESH_TOKEN are required.');
    }

    const basicAuth = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64');
    const params = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: this.refreshToken,
    });

    const res = await fetch(this.tokenUrl, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicAuth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: params.toString(),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Token refresh failed (HTTP ${res.status}): ${errText}`);
    }

    const data = await res.json();
    this.accessToken = data.access_token;
    if (data.refresh_token) {
      this.refreshToken = data.refresh_token; // Persist rotated refresh token
    }
    return data;
  }

  /**
   * Internal HTTP request with auto-retry on 401 (token refresh) and 429 (rate limit)
   */
  async request(endpoint, { method = 'GET', body = null, params = {}, retries = 3 } = {}) {
    const url = new URL(`${this.baseUrl}/v3/company/${this.realmId}${endpoint}`);
    url.searchParams.set('minorversion', this.minorversion);

    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    }

    for (let attempt = 1; attempt <= retries; attempt++) {
      if (!this.accessToken && this.refreshToken) {
        await this.refreshAccessToken();
      }

      const headers = {
        Authorization: `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      };

      const res = await fetch(url.toString(), {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });

      // Handle 401 Unauthorized (Expired Token)
      if (res.status === 401 && this.refreshToken && attempt < retries) {
        console.warn('[QBO Client] Access token expired (401). Refreshing token and retrying...');
        await this.refreshAccessToken();
        continue;
      }

      // Handle 429 Rate Limiting
      if (res.status === 429 && attempt < retries) {
        const delay = attempt * 3000;
        console.warn(`[QBO Client] Rate limited (429). Backing off for ${delay}ms...`);
        await new Promise((r) => setTimeout(r, delay));
        continue;
      }

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        const fault = json.Fault;
        const errDetail = fault?.Error?.[0];
        const error = new Error(
          errDetail?.Detail || errDetail?.Message || `QBO API Error (HTTP ${res.status})`
        );
        error.status = res.status;
        error.code = errDetail?.code;
        error.element = errDetail?.element;
        error.fault = fault;
        throw error;
      }

      return json;
    }
    throw new Error(`Max retries (${retries}) exceeded for ${method} ${endpoint}`);
  }

  // --- Core Company & Tax Operations ---

  async getCompanyInfo() {
    return this.request(`/companyinfo/${this.realmId}`);
  }

  async getUKTaxCodes(refresh = false) {
    if (this.taxCodeCache && !refresh) return this.taxCodeCache;

    const res = await this.query('SELECT * FROM TaxCode WHERE Active = true');
    const taxCodes = res.QueryResponse?.TaxCode || [];

    const map = {
      standard20: null,
      reduced5: null,
      zero: null,
      exempt: null,
      noVat: null,
      reverseCharge: null,
      raw: taxCodes,
    };

    for (const tc of taxCodes) {
      const name = (tc.Name || '').toUpperCase();
      if (name.includes('20.0%') || name.includes('STANDARD') || name === '20.0% S') {
        map.standard20 = tc.Id;
      } else if (name.includes('5.0%') || name.includes('REDUCED') || name === '5.0% R') {
        map.reduced5 = tc.Id;
      } else if (name.includes('0.0%') || name.includes('ZERO') || name === '0.0% Z') {
        map.zero = tc.Id;
      } else if (name.includes('EXEMPT')) {
        map.exempt = tc.Id;
      } else if (name.includes('NO VAT') || name.includes('OUT OF SCOPE')) {
        map.noVat = tc.Id;
      } else if (name.includes('RC') || name.includes('REVERSE CHARGE')) {
        map.reverseCharge = tc.Id;
      }
    }

    this.taxCodeCache = map;
    return map;
  }

  // --- Query API ---

  async query(queryString) {
    return this.request('/query', { params: { query: queryString } });
  }

  // --- Invoices & Sales Ledger ---

  async createInvoice(invoicePayload) {
    return this.request('/invoice', { method: 'POST', body: invoicePayload });
  }

  async getInvoice(id) {
    return this.request(`/invoice/${encodeURIComponent(id)}`);
  }

  async updateInvoice(id, syncToken, updateFields) {
    return this.request('/invoice', {
      method: 'POST',
      body: { Id: id, SyncToken: syncToken, sparse: true, ...updateFields },
    });
  }

  async voidInvoice(id, syncToken) {
    return this.request('/invoice', {
      method: 'POST',
      params: { operation: 'void' },
      body: { Id: id, SyncToken: syncToken },
    });
  }

  // --- Supplier Bills & Purchases ---

  async createBill(billPayload) {
    return this.request('/bill', { method: 'POST', body: billPayload });
  }

  async createPurchase(purchasePayload) {
    return this.request('/purchase', { method: 'POST', body: purchasePayload });
  }

  // --- Double-Entry General Journal ---

  async createJournalEntry(journalPayload) {
    // Client-side balancing validation
    let debitSum = 0;
    let creditSum = 0;
    for (const line of journalPayload.Line || []) {
      const detail = line.JournalEntryLineDetail;
      const amt = Number(line.Amount || 0);
      if (detail?.PostingType === 'Debit') debitSum += amt;
      else if (detail?.PostingType === 'Credit') creditSum += amt;
    }

    const diff = Math.abs(Math.round(debitSum * 100) - Math.round(creditSum * 100));
    if (diff > 0) {
      throw new Error(
        `Journal entry validation failed: Debits (£${debitSum.toFixed(2)}) != Credits (£${creditSum.toFixed(2)})`
      );
    }

    return this.request('/journalentry', { method: 'POST', body: journalPayload });
  }

  // --- Payments & Banking ---

  async createPayment(paymentPayload) {
    return this.request('/payment', { method: 'POST', body: paymentPayload });
  }

  async createBillPayment(billPaymentPayload) {
    return this.request('/billpayment', { method: 'POST', body: billPaymentPayload });
  }

  // --- Batch Operations (Up to 30 items) ---

  async executeBatch(batchItemRequests) {
    if (!Array.isArray(batchItemRequests) || batchItemRequests.length > 30) {
      throw new Error('Batch payload must be an array of at most 30 items.');
    }
    return this.request('/batch', {
      method: 'POST',
      body: { BatchItemRequest: batchItemRequests },
    });
  }

  // --- Statutory Reports ---

  async getProfitAndLoss(params = {}) {
    return this.request('/reports/ProfitAndLoss', { params });
  }

  async getBalanceSheet(params = {}) {
    return this.request('/reports/BalanceSheet', { params });
  }

  async getTrialBalance(params = {}) {
    return this.request('/reports/TrialBalance', { params });
  }
}
