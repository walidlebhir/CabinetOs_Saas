package com.OS.ClinicOs.cabinet.Dto;

/**
 * Informations du cabinet telles qu'elles doivent etre affichees dans l'espace
 * admin. On expose l'adresse et le contact, mais jamais la configuration SMTP
 * ni le mot de passe associe.
 */
public record CabinetInfoResponse(
        String id,
        String nom,
        String specialite,
        String ville,
        String localisation,
        String status,
        String email,
        Double latitude,
        Double longitude,
        boolean emailActive,
        long nombreMedecins,
        long nombreSecretaires
) {
}
