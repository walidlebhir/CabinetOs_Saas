package com.OS.ClinicOs.medecin.Dto;

public record MedecinSelfUpdateRequest(
        String specialite,
        String teliphone,
        String biographie,
        Integer anneesExperience
) {
}
