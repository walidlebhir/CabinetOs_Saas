package com.OS.ClinicOs.admin.dto;

import com.OS.ClinicOs.abonnement.Entity.Enum.StatusAbonnement;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record AdminAbonnementResponse(
        UUID id,
        UUID cabinetId,
        String cabinetNom,
        String cabinetVille,
        String planCode,
        String planNom,
        StatusAbonnement status,
        BigDecimal montant,
        String devise,
        long nombrePaiements,
        LocalDateTime dateDebut,
        LocalDateTime dateFin,
        LocalDateTime dateAnnulation,
        LocalDateTime prochainFacturation,
        LocalDateTime createdAt
) {
}
