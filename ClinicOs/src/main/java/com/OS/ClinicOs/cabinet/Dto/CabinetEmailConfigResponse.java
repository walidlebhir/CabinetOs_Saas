package com.OS.ClinicOs.cabinet.Dto;

import java.util.UUID;

public record CabinetEmailConfigResponse(
        UUID cabinetId,
        String smtpHost,
        Integer smtpPort,
        String username,
        String fromName,
        Boolean enabled
) {
}