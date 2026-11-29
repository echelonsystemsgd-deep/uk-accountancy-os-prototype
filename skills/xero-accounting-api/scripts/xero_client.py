"""
Production Xero Accounting REST API Client (Python 3)
Standard library only: urllib.request, json, base64, time.
Supports UK VAT (OUTPUT2/INPUT2), token rotation, manual journal balancing, and tenant-id scoping.
"""

import os
import json
import time
import base64
import urllib.request
import urllib.parse
import urllib.error

class XeroClient:
    def __init__(self, client_id=None, client_secret=None, tenant_id=None,
                 access_token=None, refresh_token=None):
        self.client_id = client_id or os.environ.get("XERO_CLIENT_ID")
        self.client_secret = client_secret or os.environ.get("XERO_CLIENT_SECRET")
        self.tenant_id = tenant_id or os.environ.get("XERO_TENANT_ID")
        self.access_token = access_token or os.environ.get("XERO_ACCESS_TOKEN")
        self.refresh_token = refresh_token or os.environ.get("XERO_REFRESH_TOKEN")

        self.base_url = "https://api.xero.com/api.xro/2.0"
        self.identity_url = "https://identity.xero.com/connect/token"
        self.connections_url = "https://api.xero.com/connections"

    def refresh_access_token(self):
        if not self.client_id or not self.client_secret or not self.refresh_token:
            raise ValueError("XERO_CLIENT_ID, XERO_CLIENT_SECRET, and XERO_REFRESH_TOKEN are required.")

        raw_auth = f"{self.client_id}:{self.client_secret}".encode("utf-8")
        basic_auth = base64.b64encode(raw_auth).decode("utf-8")
        headers = {
            "Authorization": f"Basic {basic_auth}",
            "Content-Type": "application/x-www-form-urlencoded",
            "Accept": "application/json"
        }
        body = urllib.parse.urlencode({
            "grant_type": "refresh_token",
            "refresh_token": self.refresh_token
        }).encode("utf-8")

        req = urllib.request.Request(self.identity_url, data=body, headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                self.access_token = data.get("access_token")
                if "refresh_token" in data:
                    self.refresh_token = data.get("refresh_token") # Rotate
                return data
        except urllib.error.HTTPError as e:
            err_msg = e.read().decode("utf-8")
            raise RuntimeError(f"Xero token refresh failed ({e.code}): {err_msg}") from e

    def get_tenant_id(self):
        if self.tenant_id:
            return self.tenant_id

        headers = {
            "Authorization": f"Bearer {self.access_token}",
            "Accept": "application/json"
        }
        req = urllib.request.Request(self.connections_url, headers=headers, method="GET")
        with urllib.request.urlopen(req) as resp:
            connections = json.loads(resp.read().decode("utf-8"))
            if not connections:
                raise RuntimeError("No active Xero tenant connections found.")
            self.tenant_id = connections[0]["tenantId"]
            return self.tenant_id

    def request(self, endpoint, method="GET", body=None, params=None, retries=3):
        params = params.copy() if params else {}
        query_str = urllib.parse.urlencode(params)
        url = f"{self.base_url}{endpoint}?{query_str}" if query_str else f"{self.base_url}{endpoint}"

        for attempt in range(1, retries + 1):
            if not self.access_token and self.refresh_token:
                self.refresh_access_token()
            if not self.tenant_id:
                self.get_tenant_id()

            headers = {
                "Authorization": f"Bearer {self.access_token}",
                "xero-tenant-id": self.tenant_id,
                "Content-Type": "application/json",
                "Accept": "application/json"
            }
            data = json.dumps(body).encode("utf-8") if body is not None else None
            req = urllib.request.Request(url, data=data, headers=headers, method=method)

            try:
                with urllib.request.urlopen(req) as resp:
                    raw = resp.read().decode("utf-8")
                    return json.loads(raw) if raw else {}
            except urllib.error.HTTPError as e:
                err_body = e.read().decode("utf-8")
                err_json = {}
                try:
                    err_json = json.loads(err_body)
                except Exception:
                    pass

                # Token expired
                if e.code == 401 and self.refresh_token and attempt < retries:
                    print("[XeroClient] Access token expired (401). Refreshing token...")
                    self.refresh_access_token()
                    continue

                # Rate limited
                if e.code == 429 and attempt < retries:
                    retry_sec = int(e.headers.get("Retry-After", "5"))
                    print(f"[XeroClient] Rate limited (429). Retrying in {retry_sec + 1}s...")
                    time.sleep(retry_sec + 1)
                    continue

                val_err = None
                elements = err_json.get("Elements", [])
                if elements and "ValidationErrors" in elements[0]:
                    val_err = elements[0]["ValidationErrors"][0].get("Message")
                msg = val_err or err_json.get("Message") or f"HTTP {e.code}: {e.reason}"
                raise RuntimeError(f"Xero API Error: {msg}") from e

        raise RuntimeError(f"Max retries ({retries}) exceeded for {method} {endpoint}")

    def get_organisation(self):
        return self.request("/Organisation")

    def create_invoice(self, payload):
        return self.request("/Invoices", method="POST", body={"Invoices": [payload]})

    def create_manual_journal(self, payload):
        # Validate balance: sum of LineAmount must be 0.00
        total_sum = sum(float(line.get("LineAmount", 0.0)) for line in payload.get("JournalLines", []))
        if round(total_sum, 2) != 0.0:
            raise ValueError(f"Manual Journal unbalanced: Sum of LineAmounts is £{total_sum:.2f}, must equal 0.00.")
        return self.request("/ManualJournals", method="POST", body={"ManualJournals": [payload]})
