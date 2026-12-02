-- Mercian Wealth Accountancy OS — Private Cloud Sync & Document Vault Schema
-- Project Ref: uaujpdodnpvyzjgjtyzx
-- Run in Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)

-- 1. Shared Workspace Ledger State (Desktop <-> Mobile real-time sync)
CREATE TABLE IF NOT EXISTS public.os_workspace_state (
  workspace_key TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security with NO public policies:
-- Only our authenticated Next.js server routes using SUPABASE_SERVICE_ROLE_KEY can read/write.
ALTER TABLE public.os_workspace_state ENABLE ROW LEVEL SECURITY;

-- 2. Private Client Document Vault Storage Bucket (NEVER public!)
INSERT INTO storage.buckets (id, name, public)
VALUES ('client-vault', 'client-vault', false)
ON CONFLICT (id) DO UPDATE SET public = false;
