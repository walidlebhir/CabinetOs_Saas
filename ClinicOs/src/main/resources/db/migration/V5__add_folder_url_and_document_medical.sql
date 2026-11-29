-- V5: Lien du dossier de documents medicals et table des documents uploades

ALTER TABLE dossier_medical ADD COLUMN IF NOT EXISTS folder_url VARCHAR(500);

CREATE TABLE IF NOT EXISTS document_medical (
    id UUID PRIMARY KEY,
    dossier_medical_id UUID,
    nom VARCHAR(500) NOT NULL,
    chemin VARCHAR(500) NOT NULL,
    url VARCHAR(500),
    content_type VARCHAR(255),
    taille BIGINT,
    created_at TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    CONSTRAINT fk_document_medical_dossier
        FOREIGN KEY (dossier_medical_id) REFERENCES dossier_medical(id)
);

CREATE INDEX IF NOT EXISTS idx_document_medical_dossier
    ON document_medical(dossier_medical_id);
