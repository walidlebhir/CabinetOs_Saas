package com.OS.ClinicOs.dossiermedical.dto;

import java.time.LocalDateTime;
import java.util.List;

import com.OS.ClinicOs.dossiermedical.entity.Dossier_medical;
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
        UUID rendezvousId,
        String folderUrl,
        List<DocumentMedicalResponse> documents

) {
    public static DossieMedicaleResponse from(Dossier_medical dossier) {
        List<DocumentMedicalResponse> documents = dossier.getDocuments() == null
                ? List.of()
                : dossier.getDocuments().stream().map(DocumentMedicalResponse::from).toList();

        return new DossieMedicaleResponse(
                dossier.getId(),
                dossier.getDiagnostic(),
                dossier.getObservation(),
                dossier.getTraitement(),
                dossier.getDate_consultation(),
                dossier.getPatient() != null ? dossier.getPatient().getId() : null,
                dossier.getPatient() != null && dossier.getPatient().getUser() != null
                        ? dossier.getPatient().getUser().getName()
                        : null,
                dossier.getPatient() != null ? dossier.getPatient().getPhotoUrl() : null,
                dossier.getMedecin() != null ? dossier.getMedecin().getId() : null,
                dossier.getMedecin() != null ? dossier.getMedecin().getPrenom() : null,
                dossier.getMedecin() != null ? dossier.getMedecin().getNom() : null,
                dossier.getMedecin() != null ? dossier.getMedecin().getPhotoUrl() : null,
                dossier.getRendezvous() != null ? dossier.getRendezvous().getId() : null,
                dossier.getFolderUrl(),
                documents
        );
    }
}
