package com.OS.ClinicOs.authentification.dto;

import jakarta.validation.constraints.NotBlank;

public record RefreshRequest(
        @NotBlank(message = "le refresh token est obligatoire")
        String refresh_token
) {
}
