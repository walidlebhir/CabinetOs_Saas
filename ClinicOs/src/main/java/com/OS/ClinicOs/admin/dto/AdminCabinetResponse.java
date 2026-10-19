package com.OS.ClinicOs.admin.dto;

import com.OS.ClinicOs.abonnement.Entity.Enum.StatusAbonnement;
import com.OS.ClinicOs.cabinet.Entity.Enum.Status;

import java.time.LocalDateTime;
import java.util.UUID;

public record AdminCabinetResponse(
        UUID id,
        String nom,
        String specialite,
        String ville,
        String localisation,
        Status status,
        String adminEmail,
        String adminNom,
        long nbMedecins,
        long nbSecretaires,
        String planCode,
        StatusAbonnement abonnementStatus,
        LocalDateTime createdAt
) {
}
