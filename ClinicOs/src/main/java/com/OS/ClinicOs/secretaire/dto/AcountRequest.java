package com.OS.ClinicOs.secretaire.dto;

import java.util.UUID;

public record AcountRequest(
        UUID id_secretaire ,
        String email
) {
}
