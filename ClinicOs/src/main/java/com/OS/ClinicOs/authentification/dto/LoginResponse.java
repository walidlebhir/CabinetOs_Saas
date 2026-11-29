package com.OS.ClinicOs.authentification.dto;

public record LoginResponse(
        String access_token ,
        String refresh_token
) {
}
