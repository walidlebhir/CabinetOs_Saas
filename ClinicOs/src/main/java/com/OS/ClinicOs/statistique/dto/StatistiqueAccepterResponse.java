package com.OS.ClinicOs.statistique.dto;

/** Sous-ensemble dedie au suivi des rendez-vous acceptes. */
public record StatistiqueAccepterResponse(
        long acceptes,
        long total,
        double tauxAcceptation
) {
}
