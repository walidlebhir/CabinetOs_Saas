package com.OS.ClinicOs.dossiermedical.apis;

import com.OS.ClinicOs.dossiermedical.dto.AffectationResponse;
import com.OS.ClinicOs.dossiermedical.services.DossierAffectationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/dossie/medicale/affectations")
@PreAuthorize("hasAnyRole('ADMIN', 'MEDECIN')")
public class DossierAffectationController {
    private final DossierAffectationService service;

    public DossierAffectationController(DossierAffectationService service) {
        this.service = service;
    }

    @GetMapping
    public List<AffectationResponse> lister(@AuthenticationPrincipal UserDetails user) {
        return service.lister(user.getUsername());
    }

    @PostMapping("/{id}/renvoyer-email")
    public ResponseEntity<Void> renvoyer(@PathVariable UUID id, @AuthenticationPrincipal UserDetails user) {
        service.renvoyerEmail(user.getUsername(), id);
        return ResponseEntity.accepted().build();
    }
}
