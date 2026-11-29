/**
 * Zero-dependency Vercel REST API Client (Node.js / ES Module)
 * Supports Projects, Deployments, Domains, and Environment Variables.
 */

export class VercelClient {
  constructor({ token = process.env.VERCEL_TOKEN, teamId = process.env.VERCEL_TEAM_ID } = {}) {
    if (!token) {
      throw new Error('VERCEL_TOKEN is required. Pass in constructor or set env variable.');
    }
    this.token = token;
    this.teamId = teamId;
    this.baseUrl = 'https://api.vercel.com';
  }

  buildUrl(endpoint, params = {}) {
    const url = new URL(`${this.baseUrl}${endpoint}`);
    if (this.teamId) {
      url.searchParams.set('teamId', this.teamId);
    }
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    }
    return url.toString();
  }

  async request(endpoint, { method = 'GET', body = null, params = {}, retries = 3 } = {}) {
    const url = this.buildUrl(endpoint, params);
    const headers = {
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };

    for (let attempt = 1; attempt <= retries; attempt++) {
      const res = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });

      if (res.status === 429) {
        const resetHeader = res.headers.get('x-ratelimit-reset');
        const waitMs = resetHeader
          ? Math.max(1000, parseInt(resetHeader, 10) * 1000 - Date.now() + 1000)
          : attempt * 4000;
        console.warn(`[Vercel Client] Throttled (429). Retrying in ${waitMs}ms...`);
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const message = data.error?.message || `Vercel API error HTTP ${res.status}`;
        const error = new Error(message);
        error.status = res.status;
        error.code = data.error?.code;
        error.details = data;
        throw error;
      }

      return data;
    }
    throw new Error(`Exceeded maximum retries (${retries}) for ${method} ${endpoint}`);
  }

  // Account & Teams
  async getUser() {
    return this.request('/v2/user');
  }

  async getTeams() {
    return this.request('/v2/teams');
  }

  // Projects
  async listProjects(params = {}) {
    return this.request('/v9/projects', { params });
  }

  async getProject(idOrName) {
    return this.request(`/v9/projects/${encodeURIComponent(idOrName)}`);
  }

  async createProject(payload) {
    return this.request('/v9/projects', { method: 'POST', body: payload });
  }

  async updateProject(idOrName, payload) {
    return this.request(`/v9/projects/${encodeURIComponent(idOrName)}`, {
      method: 'PATCH',
      body: payload,
    });
  }

  async deleteProject(idOrName) {
    return this.request(`/v9/projects/${encodeURIComponent(idOrName)}`, { method: 'DELETE' });
  }

  // Deployments
  async listDeployments(params = {}) {
    return this.request('/v6/deployments', { params });
  }

  async getDeployment(idOrUrl) {
    return this.request(`/v13/deployments/${encodeURIComponent(idOrUrl)}`);
  }

  async createDeployment(payload, { forceNew = true } = {}) {
    return this.request('/v13/deployments', {
      method: 'POST',
      body: payload,
      params: forceNew ? { forceNew: '1' } : {},
    });
  }

  async cancelDeployment(deploymentId) {
    return this.request(`/v13/deployments/${encodeURIComponent(deploymentId)}/cancel`, {
      method: 'POST',
    });
  }

  // Custom Domains
  async listDomains(idOrName) {
    return this.request(`/v9/projects/${encodeURIComponent(idOrName)}/domains`);
  }

  async addDomain(idOrName, domainPayload) {
    return this.request(`/v10/projects/${encodeURIComponent(idOrName)}/domains`, {
      method: 'POST',
      body: domainPayload,
    });
  }

  async verifyDomain(idOrName, domain) {
    return this.request(
      `/v9/projects/${encodeURIComponent(idOrName)}/domains/${encodeURIComponent(domain)}/verify`,
      { method: 'POST' }
    );
  }

  async removeDomain(idOrName, domain) {
    return this.request(
      `/v9/projects/${encodeURIComponent(idOrName)}/domains/${encodeURIComponent(domain)}`,
      { method: 'DELETE' }
    );
  }

  // Environment Variables
  async listEnv(idOrName) {
    return this.request(`/v9/projects/${encodeURIComponent(idOrName)}/env`);
  }

  async createOrUpsertEnv(idOrName, envPayload) {
    return this.request(`/v10/projects/${encodeURIComponent(idOrName)}/env`, {
      method: 'POST',
      body: envPayload,
      params: { upsert: 'true' },
    });
  }

  async deleteEnv(idOrName, envId) {
    return this.request(`/v9/projects/${encodeURIComponent(idOrName)}/env/${encodeURIComponent(envId)}`, {
      method: 'DELETE',
    });
  }
}
