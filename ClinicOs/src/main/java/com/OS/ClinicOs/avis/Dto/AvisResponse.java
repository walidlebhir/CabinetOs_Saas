package com.OS.ClinicOs.avis.Dto;

import java.util.UUID;

public record AvisResponse(
        String message,
        UUID id_avis
) {
}
