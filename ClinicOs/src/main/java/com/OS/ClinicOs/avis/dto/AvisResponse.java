package com.OS.ClinicOs.avis.dto;

import java.util.UUID;

public record AvisResponse(
        String message,
        UUID id_avis
) {
}
