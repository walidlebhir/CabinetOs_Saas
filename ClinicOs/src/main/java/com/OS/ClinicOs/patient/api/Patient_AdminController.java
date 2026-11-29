package com.OS.ClinicOs.patient.Api;

import com.OS.ClinicOs.patient.dto.PatientAccountRequest;
import com.OS.ClinicOs.patient.dto.PatientAccountResponse;
import com.OS.ClinicOs.patient.Services.PatientService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/Admin/api/patient")
public class Patient_AdminController {

    private final PatientService patientService;

    public Patient_AdminController(PatientService patientService) {
        this.patientService = patientService;
    }

    /**
     * Cree un compte patient avec un mot de passe aleatoire envoye par email.
     * Reserve a l'admin de cabinet.
     *
     * @param request nom + email obligatoires, autres infos patient optionnelles
     * @return identifiants du compte cree
     */
    @PostMapping("/account/create")
    @PreAuthorize("hasRole('ADMIN')")
    public PatientAccountResponse CreatePatientAccount(
            @Valid @RequestBody PatientAccountRequest request
    ) {
        return this.patientService.CreatePatientAccount(request);
    }
}
