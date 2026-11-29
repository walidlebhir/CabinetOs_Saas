package com.OS.ClinicOs.cabinet.dto;

public record CabinetEmailConfigRequest(
        String smtpHost,
        Integer smtpPort,
        String username,
        String password,
        String fromName,
        Boolean enabled
) {
}