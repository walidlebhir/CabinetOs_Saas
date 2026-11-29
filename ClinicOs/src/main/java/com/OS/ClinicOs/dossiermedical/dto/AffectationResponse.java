package com.OS.ClinicOs.dossiermedical.dto;

import com.OS.ClinicOs.dossiermedical.entity.DossierAffectation;
import com.OS.ClinicOs.dossiermedical.entity.Enum.StatutAffectation;
import java.time.LocalDateTime;
import java.util.UUID;

public record AffectationResponse(
        UUID id, UUID dossierId, String medecin, String cabinet,
        StatutAffectation statut, LocalDateTime createdAt, LocalDateTime decidedAt
) {
    public static AffectationResponse from(DossierAffectation demande) {
        var medecin = demande.getDossier().getMedecin();
        return new AffectationResponse(
                demande.getId(), demande.getDossier().getId(),
                (medecin.getPrenom() == null ? "" : medecin.getPrenom() + " ")
                        + (medecin.getNom() == null ? "" : medecin.getNom()),
                medecin.getCabinet() == null ? null : medecin.getCabinet().getNom(),
                demande.getStatut(), demande.getCreatedAt(), demande.getDecidedAt());
    }
}
