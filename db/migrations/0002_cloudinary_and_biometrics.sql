-- Stack Fellows OS — Migration 0002: Cloudinary URLs & WebAuthn Biometric Credentials
-- Additive migration; safe for existing databases.

ALTER TABLE sf_users
  ADD COLUMN IF NOT EXISTS avatar_url TEXT;

ALTER TABLE sf_documents
  ADD COLUMN IF NOT EXISTS file_url TEXT;

CREATE TABLE IF NOT EXISTS sf_webauthn_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES sf_users(id) ON DELETE CASCADE,
  credential_id TEXT NOT NULL UNIQUE,
  public_key TEXT NOT NULL,
  counter BIGINT NOT NULL DEFAULT 0,
  transports TEXT[] NOT NULL DEFAULT '{}',
  device_name TEXT NOT NULL DEFAULT 'Device Fingerprint',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sf_webauthn_user ON sf_webauthn_credentials (user_id);
