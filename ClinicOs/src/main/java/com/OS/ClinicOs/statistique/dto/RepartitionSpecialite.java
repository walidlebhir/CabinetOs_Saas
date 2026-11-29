package com.OS.ClinicOs.statistique.dto;

/** Repartition des rendez-vous par specialite de medecin. */
public record RepartitionSpecialite(
        String label,
        long count,
        double percent
) {
}
