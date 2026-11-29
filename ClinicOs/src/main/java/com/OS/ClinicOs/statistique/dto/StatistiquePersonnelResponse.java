package com.OS.ClinicOs.statistique.dto;

/** Effectif du cabinet et patients ayant eu au moins un rendez-vous. */
public record StatistiquePersonnelResponse(
        long medecins,
        long secretaires,
        long patients
) {
}
