package com.OS.ClinicOs.dossierMedical.Dto;

import java.time.LocalDateTime;

public record DossieMedicaleUpdateRequest(
        String diagnostic,
        String observation,
        String traitement,
        LocalDateTime date_consultation
) {
}