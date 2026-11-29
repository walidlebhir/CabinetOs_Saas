package com.OS.ClinicOs.abonnement.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record PlanAbonnementResponse(
        UUID id,
        String code,
        String name,
        String description,
        BigDecimal prixMensuel,
        BigDecimal prixAnnuel,
        int maxSecretaires,
        int maxPatient,
        int maxRdvMensuels,
        String fonctionnalites,
        boolean actif
) {
}
