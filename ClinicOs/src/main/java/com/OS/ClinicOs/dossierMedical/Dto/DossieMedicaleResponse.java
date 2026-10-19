package com.OS.ClinicOs.dossierMedical.Dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record DossieMedicaleResponse(
        UUID id,
        String diagnostic,
        String observation,
        String traitement,
        LocalDateTime dateConsultation,
        UUID patientId,
        String nomPatient,
        String photoPatientUrl,
        UUID medecinId,
        String prenomMedecin,
        String nomMedecin,
        String photoMedecinUrl,
        UUID rendezvousId

) {
}