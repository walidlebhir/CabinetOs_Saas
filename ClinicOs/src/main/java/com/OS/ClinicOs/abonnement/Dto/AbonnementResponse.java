package com.OS.ClinicOs.abonnement.Dto;

import com.OS.ClinicOs.abonnement.Entity.Enum.StatusAbonnement;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record AbonnementResponse(
        UUID id,
        UUID cabinetId,
        String planCode,
        String planNom,
        StatusAbonnement status,
        BigDecimal montant,
        String devise,
        LocalDateTime dateDebut,
        LocalDateTime dateFin,
        LocalDateTime dateAnnulation,
        LocalDateTime prochainFacturation
) {
}
