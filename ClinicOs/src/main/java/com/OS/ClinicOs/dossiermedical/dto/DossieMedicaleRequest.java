package com.OS.ClinicOs.dossiermedical.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record DossieMedicaleRequest(
        String email_patient ,
        String diagnostique ,
        String observation ,
        String traitement ,
        UUID id_rendezvous ,
        LocalDateTime date_consultation

) {
}
