package com.OS.ClinicOs.medecin.dto;

import java.util.UUID;

public record MedecinResponse(
        UUID id ,
        String nom ,
        String prenom ,
        String specialite ,
        String numeroOrder ,
        String teliphone ,
        String biographie ,
        int anneesExperience ,
        String email ,
        boolean hasAccount ,
        UUID accountId ,
        Boolean accountActive ,
        UUID cabinetId ,
        String cabinetNom ,
        String photoUrl
) {
}
