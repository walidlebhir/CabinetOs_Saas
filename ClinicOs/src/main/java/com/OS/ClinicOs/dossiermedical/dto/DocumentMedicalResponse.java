package com.OS.ClinicOs.dossiermedical.dto;

import com.OS.ClinicOs.dossiermedical.entity.DocumentMedical;

import java.time.LocalDateTime;
import java.util.UUID;

public record DocumentMedicalResponse(
        UUID id,
        String nom,
        String url,
        String contentType,
        Long taille,
        LocalDateTime createdAt
) {
    public static DocumentMedicalResponse from(DocumentMedical document) {
        return new DocumentMedicalResponse(
                document.getId(),
                document.getNom(),
                document.getUrl(),
                document.getContentType(),
                document.getTaille(),
                document.getCreatedAt()
        );
    }
}
