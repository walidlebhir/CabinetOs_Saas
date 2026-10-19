package com.OS.ClinicOs.admin.dto;

import com.OS.ClinicOs.abonnement.Dto.PaiementResponse;
import com.OS.ClinicOs.abonnement.Dto.PlanAbonnementResponse;
import com.OS.ClinicOs.abonnement.Dto.QuotaUsageResponse;
import com.OS.ClinicOs.cabinet.Entity.Enum.Status;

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
