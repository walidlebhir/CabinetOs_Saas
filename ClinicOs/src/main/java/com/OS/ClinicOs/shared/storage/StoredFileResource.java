package com.OS.ClinicOs.shared.storage;

import org.springframework.core.io.ByteArrayResource;

/**
 * Ressource en memoires decoupee depuis S3, avec son type MIME d'origine.
 * Permet de servir le fichier via /uploads/** sans exposer le bucket.
 */
public class StoredFileResource extends ByteArrayResource {
    private final String contentType;
    private final String filename;

    public StoredFileResource(byte[] content, String contentType, String filename) {
        super(content);
        this.contentType = contentType;
        this.filename = filename;
    }

    public String getContentType() {
        return contentType;
    }

    @Override
    public String getFilename() {
        return filename;
    }

    @Override
    public long contentLength() {
        return getByteArray().length;
    }
}
