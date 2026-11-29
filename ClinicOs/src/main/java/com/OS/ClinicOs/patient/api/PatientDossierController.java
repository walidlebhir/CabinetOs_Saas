package com.OS.ClinicOs.patient.Api;

import com.OS.ClinicOs.dossiermedical.dto.*;
import com.OS.ClinicOs.patient.Services.PatientDossierValidationService;
import com.OS.ClinicOs.shared.dto.PageResponse;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping({"/api/patient/dossiers", "/patient/dossiers"})
@PreAuthorize("hasRole('PATIENT')")
public class PatientDossierController {
    private final PatientDossierValidationService service;

    public PatientDossierController(PatientDossierValidationService service) {
        this.service = service;
    }

    @GetMapping("/demandes")
    public List<AffectationResponse> demandes(@AuthenticationPrincipal UserDetails user) {
        return service.demandes(user.getUsername());
    }

    @PatchMapping("/demandes/{id}/accepter")
    public AffectationResponse accepter(@PathVariable UUID id, @AuthenticationPrincipal UserDetails user) {
        return service.decider(user.getUsername(), id, true);
    }

    @PatchMapping("/demandes/{id}/refuser")
    public AffectationResponse refuser(@PathVariable UUID id, @AuthenticationPrincipal UserDetails user) {
        return service.decider(user.getUsername(), id, false);
    }

    @GetMapping
    public List<DossieMedicaleResponse> dossiers(@AuthenticationPrincipal UserDetails user) {
        return service.dossiers(user.getUsername());
    }

    @GetMapping("/demandes/page")
    public PageResponse<AffectationResponse> demandesPage(
            @AuthenticationPrincipal UserDetails user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return service.demandesPage(user.getUsername(), page, size);
    }

    @GetMapping("/page")
    public PageResponse<DossieMedicaleResponse> dossiersPage(
            @AuthenticationPrincipal UserDetails user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return service.dossiersPage(user.getUsername(), page, size);
    }
}
