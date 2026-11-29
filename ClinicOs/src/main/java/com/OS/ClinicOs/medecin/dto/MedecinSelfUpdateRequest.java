package com.OS.ClinicOs.medecin.dto;

public record MedecinSelfUpdateRequest(
        String specialite,
        String teliphone,
        String biographie,
        Integer anneesExperience
) {
}
