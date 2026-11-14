package com.OS.ClinicOs.authentification.Dto;

import jakarta.validation.constraints.NotBlank;

public record RefreshRequest(
        @NotBlank(message = "le refresh token est obligatoire")
        String refresh_token
) {
}
