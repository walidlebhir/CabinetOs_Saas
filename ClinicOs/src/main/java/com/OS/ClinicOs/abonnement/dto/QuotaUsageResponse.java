package com.OS.ClinicOs.abonnement.dto;

import java.util.List;
import java.util.UUID;

public record QuotaUsageResponse(
        UUID cabinetId,
        String planCode,
        List<QuotaLigne> lignes
) {

    public record QuotaLigne(
            String code,
            String libelle,
            long utilise,
            int limite
    ) {
    }
}
