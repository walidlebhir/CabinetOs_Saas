package com.OS.ClinicOs.secretaire.api;

import com.OS.ClinicOs.Security.CurrentSecretaireProvider;
import com.OS.ClinicOs.medecin.dto.MedecinResponse;
import com.OS.ClinicOs.medecin.entity.Medecin;
import com.OS.ClinicOs.medecin.repository.MedecinRepository;
import com.OS.ClinicOs.medecin.services.Interface.MedecinService;
import com.OS.ClinicOs.secretaire.entity.Secretaire;
import com.OS.ClinicOs.shared.dto.PageResponse;
import com.OS.ClinicOs.shared.exception.exception_per.PersonnelleException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.services.AcountService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/secretaire/medecins")
public class SecretaireMedecinController {

    private final CurrentSecretaireProvider currentSecretaire ;
    private final MedecinService medecinService ;
    private final MedecinRepository medecinRepository ;
    private final AcountService acountService ;

    public SecretaireMedecinController(
            CurrentSecretaireProvider currentSecretaire ,
            MedecinService medecinService ,
            MedecinRepository medecinRepository ,
            AcountService acountService
    ){
        this.currentSecretaire = currentSecretaire ;
        this.medecinService = medecinService ;
        this.medecinRepository = medecinRepository ;
        this.acountService = acountService ;
    }

    @GetMapping
    @PreAuthorize("hasRole('SECRETAIRE')")
    public List<MedecinResponse> GetMedecinsDeMonCabinet(){
        Secretaire secretaire = this.currentSecretaire.getCurrentSecretaire() ;
        UUID cabinetId = secretaire.getCabinet() != null ? secretaire.getCabinet().getId() : null ;

        if (cabinetId == null){
            throw new PersonnelleException("Aucun cabinet associe a votre compte.") ;
        }

        return this.medecinService.getALlMedecinByCabinet(cabinetId) ;
    }

    @GetMapping("/page")
    @PreAuthorize("hasRole('SECRETAIRE')")
    public PageResponse<MedecinResponse> GetMedecinsDeMonCabinetPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Secretaire secretaire = this.currentSecretaire.getCurrentSecretaire();
        UUID cabinetId = secretaire.getCabinet() != null ? secretaire.getCabinet().getId() : null;

        if (cabinetId == null) {
            throw new PersonnelleException("Aucun cabinet associe a votre compte.");
        }

        return this.medecinService.getALlMedecinByCabinet(cabinetId, page, size);
    }

    @PatchMapping("/{medecinId}/activate")
    @PreAuthorize("hasRole('SECRETAIRE')")
    public ResponseEntity<String> ActivateMedecinAccount(@PathVariable UUID medecinId){
        Medecin medecin = getScopedMedecin(medecinId) ;
        return this.acountService.activateAccount(medecin.getUser().getId()) ;
    }

    @PatchMapping("/{medecinId}/deactivate")
    @PreAuthorize("hasRole('SECRETAIRE')")
    public ResponseEntity<String> DeactivateMedecinAccount(@PathVariable UUID medecinId){
        Medecin medecin = getScopedMedecin(medecinId) ;
        return this.acountService.deactivateAccount(medecin.getUser().getId()) ;
    }

    private Medecin getScopedMedecin(UUID medecinId){
        Secretaire secretaire = this.currentSecretaire.getCurrentSecretaire() ;
        UUID cabinetId = secretaire.getCabinet() != null ? secretaire.getCabinet().getId() : null ;

        Medecin medecin = this.medecinRepository.findById(medecinId)
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Medecin introuvable avec l'id : " + medecinId
                )) ;

        if (cabinetId == null
                || medecin.getCabinet() == null
                || !cabinetId.equals(medecin.getCabinet().getId())){
            throw new PersonnelleException("Ce medecin ne fait pas partie de votre cabinet.") ;
        }

        if (medecin.getUser() == null){
            throw new PersonnelleException("Ce medecin n'a pas encore de compte utilisateur.") ;
        }

        return medecin ;
    }
}