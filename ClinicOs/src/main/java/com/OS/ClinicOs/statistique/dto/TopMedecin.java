package com.OS.ClinicOs.statistique.dto;

/** Medecin le plus sollicite sur la periode consideree. */
public record TopMedecin(
        String id,
        String name,
        String specialite,
        long consultations
) {
}
