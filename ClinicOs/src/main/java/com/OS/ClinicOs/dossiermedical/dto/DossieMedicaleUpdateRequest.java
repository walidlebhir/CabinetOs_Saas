package com.OS.ClinicOs.dossiermedical.dto;

import java.time.LocalDateTime;

public record DossieMedicaleUpdateRequest(
        String diagnostic,
        String observation,
        String traitement,
        LocalDateTime date_consultation
) {
}