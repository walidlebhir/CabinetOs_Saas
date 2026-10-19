package com.OS.ClinicOs.dossierMedical.apis;


import com.OS.ClinicOs.Security.CurrentMedecinProvider;
import com.OS.ClinicOs.dossierMedical.Dto.DossieMedicaleRequest;
import com.OS.ClinicOs.dossierMedical.Dto.DossieMedicaleResponse;
import com.OS.ClinicOs.dossierMedical.Dto.DossieMedicaleUpdateRequest;
import com.OS.ClinicOs.dossierMedical.services.DossieMedicalService;
import com.OS.ClinicOs.medecin.Entity.Medecin;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.Entity.User;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/dossie/medicale")
public class DossieMedicalController {

    private final DossieMedicalService dossiemedicalservice ;
    private final CurrentMedecinProvider currentMedecinProvider ;

    public DossieMedicalController(
            DossieMedicalService dossiemedicalservice,
            CurrentMedecinProvider currentMedecinProvider
    ){
        this.dossiemedicalservice = dossiemedicalservice ;
        this.currentMedecinProvider = currentMedecinProvider ;
    }

    @PostMapping("/create")
    public ResponseEntity<String> CreateNewDossieMedicale(
            @RequestBody DossieMedicaleRequest requestdata ,
            @AuthenticationPrincipal UserDetails userdetail
    ){
        return  this.dossiemedicalservice.CreateNewMedicaldocs(userdetail.getUsername() , requestdata) ;

    }

    @GetMapping("/medecin/list")
    @PreAuthorize("hasAnyRole('MEDECIN' , 'ADMIN')")
    public List<DossieMedicaleResponse> getDossiersParMedecin() {
        Medecin medecin = currentMedecinProvider.getCurrentMedecin();
        return dossiemedicalservice.getDossiersParMedecin(medecin);
    }

    @GetMapping("/rendezvous/{rendezvousId}")
    public DossieMedicaleResponse getDossierParRendezvous(@PathVariable java.util.UUID rendezvousId) {
        return dossiemedicalservice.getDossierParRendezvous(rendezvousId);
    }

    @GetMapping("/cabinet/list")
    @PreAuthorize("hasRole('ADMIN')")
    public List<DossieMedicaleResponse> getDossiersDuCabinet(
            @RequestParam java.util.UUID cabinetId,
            @AuthenticationPrincipal UserDetails userdetail
    ) {
        return dossiemedicalservice.getDossiersDuCabinetParAdmin(getCurrentUser(userdetail), cabinetId);
    }

    @GetMapping("/secretaire/list")
    @PreAuthorize("hasRole('SECRETAIRE')")
    public List<DossieMedicaleResponse> getDossiersDeMonCabinet(
            @AuthenticationPrincipal UserDetails userdetail
    ) {
        return dossiemedicalservice.getDossiersDuCabinetParSecretaire(getCurrentUser(userdetail));
    }

    @GetMapping("/cabinet/{cabinetId}")
    public List<DossieMedicaleResponse> getDossiersParCabinet(@PathVariable java.util.UUID cabinetId) {
        return dossiemedicalservice.getDossiersParCabinet(cabinetId);
    }

    @PutMapping("/update/{id}")
    @PreAuthorize("hasAnyRole('ADMIN' , 'SECRETAIRE' , 'MEDECIN')")
    public DossieMedicaleResponse modifierDossierMedical(
            @PathVariable java.util.UUID id,
            @RequestBody DossieMedicaleUpdateRequest requestdata,
            @AuthenticationPrincipal UserDetails userdetail
    ) {
        return dossiemedicalservice.modifierDossierMedical(getCurrentUser(userdetail), id, requestdata);
    }

    private User getCurrentUser(UserDetails userConect) {
        if (userConect == null) {
            throw new RessourceNotFoundException("Utilisateur introuvable ");
        }
        com.OS.ClinicOs.user.Entity.User user = dossiemedicalservice
                .findUserByEmail(userConect.getUsername());
        if (user == null) {
            throw new RessourceNotFoundException(
                    "Utilisateur introuvable : " + userConect.getUsername()
            );
        }
        return user;
    }
}
