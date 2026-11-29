"""
Zero-dependency Vercel REST API Client (Python 3)
Standard library only: uses urllib.request and json.
"""

import os
import json
import time
import urllib.request
import urllib.parse
import urllib.error

class VercelClient:
    def __init__(self, token=None, team_id=None):
        self.token = token or os.environ.get("VERCEL_TOKEN") or os.environ.get("VERCEL_API_TOKEN")
        if not self.token:
            raise ValueError("VERCEL_TOKEN is required. Set env var or pass into constructor.")
        self.team_id = team_id or os.environ.get("VERCEL_TEAM_ID")
        self.base_url = "https://api.vercel.com"

    def _build_url(self, endpoint, params=None):
        params = params.copy() if params else {}
        if self.team_id and "teamId" not in params:
            params["teamId"] = self.team_id
        
        query_str = urllib.parse.urlencode({k: v for k, v in params.items() if v is not None})
        if query_str:
            return f"{self.base_url}{endpoint}?{query_str}"
        return f"{self.base_url}{endpoint}"

    def request(self, endpoint, method="GET", body=None, params=None, retries=3):
        url = self._build_url(endpoint, params)
        headers = {
            "Authorization": f"Bearer {self.token}",
            "Content-Type": "application/json",
            "Accept": "application/json"
        }
        data = json.dumps(body).encode("utf-8") if body is not None else None

        for attempt in range(1, retries + 1):
            req = urllib.request.Request(url, data=data, headers=headers, method=method)
            try:
                with urllib.request.urlopen(req) as response:
                    res_body = response.read().decode("utf-8")
                    return json.loads(res_body) if res_body else {}
            except urllib.error.HTTPError as e:
                err_body = e.read().decode("utf-8")
                err_json = {}
                try:
                    err_json = json.loads(err_body)
                except Exception:
                    pass

                if e.code == 429:
                    reset_ts = e.headers.get("x-ratelimit-reset")
                    wait_sec = max(2, int(reset_ts) - int(time.time()) + 1) if reset_ts else attempt * 3
                    print(f"[VercelClient] Rate limited (429). Retrying in {wait_sec}s...")
                    time.sleep(wait_sec)
                    continue

                msg = err_json.get("error", {}).get("message") or f"HTTP {e.code}: {e.reason}"
                raise RuntimeError(f"Vercel API Exception ({e.code}): {msg}") from e

        raise RuntimeError(f"Max retries ({retries}) exceeded for {method} {endpoint}")

    # Common Methods
    def get_user(self):
        return self.request("/v2/user")

    def get_teams(self):
        return self.request("/v2/teams")

    def list_projects(self, limit=20):
        return self.request("/v9/projects", params={"limit": limit})

    def get_project(self, id_or_name):
        return self.request(f"/v9/projects/{urllib.parse.quote(id_or_name)}")

    def create_project(self, payload):
        return self.request("/v9/projects", method="POST", body=payload)

    def list_deployments(self, project_id=None, limit=20):
        params = {"limit": limit}
        if project_id:
            params["projectId"] = project_id
        return self.request("/v6/deployments", params=params)

    def get_deployment(self, id_or_url):
        return self.request(f"/v13/deployments/{urllib.parse.quote(id_or_url)}")

    def list_domains(self, id_or_name):
        return self.request(f"/v9/projects/{urllib.parse.quote(id_or_name)}/domains")

    def add_domain(self, id_or_name, domain_name):
        return self.request(f"/v10/projects/{urllib.parse.quote(id_or_name)}/domains", method="POST", body={"name": domain_name})

    def upsert_env(self, id_or_name, key, value, target=None):
        target = target or ["production", "preview", "development"]
        payload = {"key": key, "value": value, "type": "encrypted", "target": target}
        return self.request(f"/v10/projects/{urllib.parse.quote(id_or_name)}/env", method="POST", body=payload, params={"upsert": "true"})
