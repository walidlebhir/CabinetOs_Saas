-- ==========================================
-- V2: Add per-cabinet email (SMTP) configuration
-- ==========================================

ALTER TABLE cabinet ADD COLUMN IF NOT EXISTS email_smtp_host VARCHAR(255) NULL;
ALTER TABLE cabinet ADD COLUMN IF NOT EXISTS email_smtp_port INTEGER NULL;
ALTER TABLE cabinet ADD COLUMN IF NOT EXISTS email_username VARCHAR(255) NULL;
ALTER TABLE cabinet ADD COLUMN IF NOT EXISTS email_password VARCHAR(255) NULL;
ALTER TABLE cabinet ADD COLUMN IF NOT EXISTS email_from_name VARCHAR(255) NULL;
ALTER TABLE cabinet ADD COLUMN IF NOT EXISTS email_enabled BOOLEAN NOT NULL DEFAULT FALSE;