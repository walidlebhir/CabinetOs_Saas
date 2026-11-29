package com.OS.ClinicOs.admin.dto;

import com.OS.ClinicOs.abonnement.dto.PaiementResponse;
import com.OS.ClinicOs.abonnement.dto.PlanAbonnementResponse;
import com.OS.ClinicOs.abonnement.dto.QuotaUsageResponse;
import com.OS.ClinicOs.cabinet.entity.Enum.Status;

import java.util.List;
import java.util.UUID;

public record AdminCabinetDetailResponse(
        AdminCabinetResponse cabinet,
        Status statut,
        String emailMedecin,
        Double latitude,
        Double longitude,
        List<AdminMedecinResponse> medecins,
        List<AdminSecretaireResponse> secretaires,
        QuotaUsageResponse quota,
        PlanAbonnementResponse plan,
        List<PaiementResponse> derniersPaiements
) {

    public record AdminMedecinResponse(
            UUID id,
            String nom,
            String prenom,
            String specialite,
            String teliphone,
            String email,
            String photoUrl
    ) {
    }

    public record AdminSecretaireResponse(
            UUID id,
            String nom,
            String prenom,
            String teliphone,
            String email
    ) {
    }
}
