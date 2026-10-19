-- V4: Add profile photo URL to medecin and patient
ALTER TABLE medecin ADD COLUMN IF NOT EXISTS photo_url VARCHAR(500);
ALTER TABLE patient ADD COLUMN IF NOT EXISTS photo_url VARCHAR(500);
