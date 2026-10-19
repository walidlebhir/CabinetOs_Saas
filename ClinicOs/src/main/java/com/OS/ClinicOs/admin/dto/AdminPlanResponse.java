package com.OS.ClinicOs.admin.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record AdminPlanResponse(
        UUID id,
        String code,
        String name,
        String description,
        BigDecimal prixMensuel,
        BigDecimal prixAnnuel,
        int maxSecretaires,
        int maxPatients,
        int maxRdvMensuels,
        String fonctionnalites,
        boolean actif,
        long nombreAbonnements,
        long nombreAbonnementsActifs
) {
}
