package com.OS.ClinicOs.medecin.dto;

import java.util.UUID;

public record MedecinAccountRequest(
        UUID medecinId ,
        String email
) {
}
