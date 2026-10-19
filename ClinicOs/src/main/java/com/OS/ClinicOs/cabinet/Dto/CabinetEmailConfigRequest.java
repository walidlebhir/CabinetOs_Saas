package com.OS.ClinicOs.cabinet.Dto;

public record CabinetEmailConfigRequest(
        String smtpHost,
        Integer smtpPort,
        String username,
        String password,
        String fromName,
        Boolean enabled
) {
}