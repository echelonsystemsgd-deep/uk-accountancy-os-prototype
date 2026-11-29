/**
 * Production Xero Accounting REST API Client (Node.js / ES Module)
 * Specially engineered for UK Edition (HMRC VAT), OAuth 2.0 Token Rotation, and Double-Entry Ledgers.
 * Zero external dependencies.
 */

export class XeroClient {
  constructor({
    clientId = process.env.XERO_CLIENT_ID,
    clientSecret = process.env.XERO_CLIENT_SECRET,
    tenantId = process.env.XERO_TENANT_ID,
    accessToken = process.env.XERO_ACCESS_TOKEN,
    refreshToken = process.env.XERO_REFRESH_TOKEN,
  } = {}) {
    this.clientId = clientId;
    this.clientSecret = clientSecret;
    this.tenantId = tenantId;
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;

    this.baseUrl = 'https://api.xero.com/api.xro/2.0';
    this.identityUrl = 'https://identity.xero.com/connect/token';
    this.connectionsUrl = 'https://api.xero.com/connections';

    this.taxRatesCache = null;
  }

  /**
   * Refresh OAuth 2.0 token with rotation handling
   */
  async refreshAccessToken() {
    if (!this.clientId || !this.clientSecret || !this.refreshToken) {
      throw new Error('XERO_CLIENT_ID, XERO_CLIENT_SECRET, and XERO_REFRESH_TOKEN are required to refresh.');
    }

    const basicAuth = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64');
    const params = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: this.refreshToken,
    });

    const res = await fetch(this.identityUrl, {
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
      throw new Error(`Xero token refresh failed (HTTP ${res.status}): ${errText}`);
    }

    const data = await res.json();
    this.accessToken = data.access_token;
    if (data.refresh_token) {
      this.refreshToken = data.refresh_token; // Critical: Rotate refresh token
    }
    return data;
  }

  /**
   * Get authorized tenant ID if not already configured
   */
  async getTenantId() {
    if (this.tenantId) return this.tenantId;

    const res = await fetch(this.connectionsUrl, {
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        Accept: 'application/json',
      },
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch Xero connections: HTTP ${res.status}`);
    }

    const connections = await res.json();
    if (!connections || connections.length === 0) {
      throw new Error('No active Xero tenant connections found.');
    }

    this.tenantId = connections[0].tenantId;
    return this.tenantId;
  }

  /**
   * Internal HTTP request with auto-retry on 401 (token refresh) and 429 (rate limits)
   */
  async request(endpoint, { method = 'GET', body = null, params = {}, headers = {}, retries = 3 } = {}) {
    const url = new URL(`${this.baseUrl}${endpoint}`);
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    }

    for (let attempt = 1; attempt <= retries; attempt++) {
      if (!this.accessToken && this.refreshToken) {
        await this.refreshAccessToken();
      }
      if (!this.tenantId) {
        await this.getTenantId();
      }

      const reqHeaders = {
        Authorization: `Bearer ${this.accessToken}`,
        'xero-tenant-id': this.tenantId,
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...headers,
      };

      const res = await fetch(url.toString(), {
        method,
        headers: reqHeaders,
        body: body ? JSON.stringify(body) : undefined,
      });

      // 401 Expired Token
      if (res.status === 401 && this.refreshToken && attempt < retries) {
        console.warn('[Xero Client] Access token expired (401). Refreshing token...');
        await this.refreshAccessToken();
        continue;
      }

      // 429 Rate Limiting
      if (res.status === 429 && attempt < retries) {
        const retryAfter = parseInt(res.headers.get('Retry-After') || '5', 10);
        console.warn(`[Xero Client] Rate limited (429). Waiting ${retryAfter + 1}s...`);
        await new Promise((r) => setTimeout(r, (retryAfter + 1) * 1000));
        continue;
      }

      if (res.status === 304) {
        return null; // Not modified
      }

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        const validationErr = json.Elements?.[0]?.ValidationErrors?.[0]?.Message;
        const msg = validationErr || json.Message || `Xero API Error (HTTP ${res.status})`;
        const error = new Error(msg);
        error.status = res.status;
        error.errorNumber = json.ErrorNumber;
        error.elements = json.Elements;
        throw error;
      }

      return json;
    }
    throw new Error(`Max retries (${retries}) exceeded for ${method} ${endpoint}`);
  }

  // --- Organisation & Settings ---

  async getOrganisation() {
    return this.request('/Organisation');
  }

  async getTaxRates() {
    return this.request('/TaxRates');
  }

  // --- Contacts (Customers & Suppliers) ---

  async listContacts(whereClause = 'Status=="ACTIVE"') {
    return this.request('/Contacts', { params: { where: whereClause } });
  }

  async createContact(contactPayload) {
    return this.request('/Contacts', {
      method: 'POST',
      body: { Contacts: [contactPayload] },
    });
  }

  // --- Invoices & Bills (ACCREC / ACCPAY) ---

  async listInvoices(params = {}) {
    return this.request('/Invoices', { params });
  }

  async getInvoice(invoiceId) {
    return this.request(`/Invoices/${encodeURIComponent(invoiceId)}`);
  }

  async createInvoice(invoicePayload, { summarizeErrors = false } = {}) {
    return this.request('/Invoices', {
      method: 'POST',
      params: { summarizeErrors: summarizeErrors ? 'true' : 'false' },
      body: { Invoices: [invoicePayload] },
    });
  }

  async createInvoicesBatch(invoicesArray, { summarizeErrors = false } = {}) {
    return this.request('/Invoices', {
      method: 'POST',
      params: { summarizeErrors: summarizeErrors ? 'true' : 'false' },
      body: { Invoices: invoicesArray },
    });
  }

  async downloadInvoicePdf(invoiceId) {
    const url = `${this.baseUrl}/Invoices/${encodeURIComponent(invoiceId)}/pdf`;
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        'xero-tenant-id': this.tenantId,
        Accept: 'application/pdf',
      },
    });
    if (!res.ok) throw new Error(`Failed to download invoice PDF: HTTP ${res.status}`);
    return Buffer.from(await res.arrayBuffer());
  }

  // --- Payments & Bank Transactions ---

  async createPayment(paymentPayload) {
    return this.request('/Payments', {
      method: 'POST',
      body: { Payments: [paymentPayload] },
    });
  }

  async createBankTransaction(bankTxPayload) {
    return this.request('/BankTransactions', {
      method: 'POST',
      body: { BankTransactions: [bankTxPayload] },
    });
  }

  async createBankTransfer(fromCode, toCode, amount, date = new Date().toISOString().split('T')[0]) {
    return this.request('/BankTransfers', {
      method: 'POST',
      body: {
        BankTransfers: [
          {
            FromBankAccount: { Code: fromCode },
            ToBankAccount: { Code: toCode },
            Amount: amount,
            Date: date,
          },
        ],
      },
    });
  }

  // --- Manual Journals (Double Entry) ---

  async createManualJournal(journalPayload) {
    // Validate balance: sum of LineAmounts must equal 0.00
    let sum = 0;
    for (const line of journalPayload.JournalLines || []) {
      sum += Number(line.LineAmount || 0);
    }
    const rounded = Math.round(sum * 100) / 100;
    if (rounded !== 0.0) {
      throw new Error(
        `Manual Journal validation failed: Debits (+${journalPayload.JournalLines.filter((l) => l.LineAmount > 0).reduce((a, b) => a + b.LineAmount, 0)}) != Credits (-${Math.abs(journalPayload.JournalLines.filter((l) => l.LineAmount < 0).reduce((a, b) => a + b.LineAmount, 0))}). Sum is £${rounded.toFixed(2)}.`
      );
    }

    return this.request('/ManualJournals', {
      method: 'POST',
      body: { ManualJournals: [journalPayload] },
    });
  }

  // --- Tracking Categories ---

  async getTrackingCategories() {
    return this.request('/TrackingCategories');
  }

  // --- Statutory Reports ---

  async getProfitAndLoss(params = {}) {
    return this.request('/Reports/ProfitAndLoss', { params });
  }

  async getBalanceSheet(params = {}) {
    return this.request('/Reports/BalanceSheet', { params });
  }

  async getTrialBalance(params = {}) {
    return this.request('/Reports/TrialBalance', { params });
  }
}
