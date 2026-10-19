package com.OS.ClinicOs.secretaire.Api;

import com.OS.ClinicOs.patient.Dto.PatientResponse;
import com.OS.ClinicOs.patient.Services.PatientService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/secretaire/patients")
public class SecretairePatientController {

    private final PatientService patientService;

    public SecretairePatientController(PatientService patientService) {
        this.patientService = patientService;
    }

    /**
     * Recherche des patients par nom ou email, pour creer un rendez-vous
     * depuis l'espace secretaire (recherche >= 2 caracteres, 20 resultats max).
     *
     * @param recherche terme de recherche (nom ou email du patient)
     * @return patients correspondants
     */
    @GetMapping
    @PreAuthorize("hasRole('SECRETAIRE')")
    public List<PatientResponse> rechercherPatients(
            @RequestParam(name = "recherche", required = false) String recherche
    ) {
        return this.patientService.rechercherPatients(recherche);
    }
}
