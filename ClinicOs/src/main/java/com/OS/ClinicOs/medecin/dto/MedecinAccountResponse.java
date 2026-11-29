package com.OS.ClinicOs.medecin.dto;

import java.util.UUID;

public record MedecinAccountResponse(
        UUID medecinId ,
        String email ,
        String generatedPassword
) {
}
