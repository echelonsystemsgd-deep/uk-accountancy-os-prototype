"""
Production QuickBooks Online (QBO) REST API Client (Python 3)
Standard library only: uses urllib.request, json, base64, time.
Supports UK VAT, OAuth 2.0 refresh, batching, queries, and journal balancing.
"""

import os
import json
import time
import base64
import urllib.request
import urllib.parse
import urllib.error

class QuickBooksClient:
    def __init__(self, client_id=None, client_secret=None, realm_id=None,
                 access_token=None, refresh_token=None, environment="production", minorversion="75"):
        self.realm_id = realm_id or os.environ.get("QBO_REALM_ID")
        if not self.realm_id:
            raise ValueError("QBO_REALM_ID is required.")

        self.client_id = client_id or os.environ.get("QBO_CLIENT_ID")
        self.client_secret = client_secret or os.environ.get("QBO_CLIENT_SECRET")
        self.access_token = access_token or os.environ.get("QBO_ACCESS_TOKEN")
        self.refresh_token = refresh_token or os.environ.get("QBO_REFRESH_TOKEN")
        self.environment = environment or os.environ.get("QBO_ENVIRONMENT", "production")
        self.minorversion = minorversion

        self.base_url = (
            "https://sandbox-quickbooks.api.intuit.com"
            if self.environment == "sandbox"
            else "https://quickbooks.api.intuit.com"
        )
        self.token_url = "https://oauth.platform.intuit.com/oauth/v1/tokens/bearer"
        self._tax_code_cache = None

    def refresh_access_token(self):
        if not self.client_id or not self.client_secret or not self.refresh_token:
            raise ValueError("QBO_CLIENT_ID, QBO_CLIENT_SECRET, and QBO_REFRESH_TOKEN are required to refresh.")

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

        req = urllib.request.Request(self.token_url, data=body, headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                self.access_token = data.get("access_token")
                if "refresh_token" in data:
                    self.refresh_token = data.get("refresh_token")
                return data
        except urllib.error.HTTPError as e:
            err_msg = e.read().decode("utf-8")
            raise RuntimeError(f"Token refresh failed ({e.code}): {err_msg}") from e

    def request(self, endpoint, method="GET", body=None, params=None, retries=3):
        params = params.copy() if params else {}
        params["minorversion"] = self.minorversion

        query_str = urllib.parse.urlencode(params)
        url = f"{self.base_url}/v3/company/{self.realm_id}{endpoint}?{query_str}"

        for attempt in range(1, retries + 1):
            if not self.access_token and self.refresh_token:
                self.refresh_access_token()

            headers = {
                "Authorization": f"Bearer {self.access_token}",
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

                # Token expired (401)
                if e.code == 401 and self.refresh_token and attempt < retries:
                    print("[QBOClient] Access token expired (401). Refreshing token...")
                    self.refresh_access_token()
                    continue

                # Rate limited (429)
                if e.code == 429 and attempt < retries:
                    wait_sec = attempt * 3
                    print(f"[QBOClient] Rate limited (429). Retrying in {wait_sec}s...")
                    time.sleep(wait_sec)
                    continue

                fault = err_json.get("Fault", {})
                errors = fault.get("Error", [{}])
                msg = errors[0].get("Detail") or errors[0].get("Message") or f"HTTP {e.code}: {e.reason}"
                code = errors[0].get("code")
                raise RuntimeError(f"QuickBooks API Error ({code}): {msg}") from e

        raise RuntimeError(f"Max retries ({retries}) exceeded for {method} {endpoint}")

    def query(self, query_string):
        return self.request("/query", params={"query": query_string})

    def get_company_info(self):
        return self.request(f"/companyinfo/{self.realm_id}")

    def create_invoice(self, payload):
        return self.request("/invoice", method="POST", body=payload)

    def create_bill(self, payload):
        return self.request("/bill", method="POST", body=payload)

    def create_journal_entry(self, payload):
        # Balanced check
        debits, credits = 0.0, 0.0
        for line in payload.get("Line", []):
            detail = line.get("JournalEntryLineDetail", {})
            amt = float(line.get("Amount", 0.0))
            if detail.get("PostingType") == "Debit":
                debits += amt
            elif detail.get("PostingType") == "Credit":
                credits += amt

        if round(debits, 2) != round(credits, 2):
            raise ValueError(f"Journal unbalanced: Debits (£{debits:.2f}) != Credits (£{credits:.2f})")

        return self.request("/journalentry", method="POST", body=payload)

    def execute_batch(self, batch_items):
        if len(batch_items) > 30:
            raise ValueError("Max 30 items allowed in QBO batch payload.")
        return self.request("/batch", method="POST", body={"BatchItemRequest": batch_items})
