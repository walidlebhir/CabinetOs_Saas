package com.OS.ClinicOs.dossiermedical.apis;


import com.OS.ClinicOs.Security.CurrentMedecinProvider;
import com.OS.ClinicOs.dossiermedical.dto.DossieMedicaleRequest;
import com.OS.ClinicOs.dossiermedical.dto.DossieMedicaleResponse;
import com.OS.ClinicOs.dossiermedical.dto.DossieMedicaleUpdateRequest;
import com.OS.ClinicOs.dossiermedical.services.DossieMedicalService;
import com.OS.ClinicOs.medecin.entity.Medecin;
import com.OS.ClinicOs.shared.dto.PageResponse;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.entity.User;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/dossie/medicale")
@PreAuthorize("hasAnyRole('ADMIN', 'MEDECIN', 'SECRETAIRE')")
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
    @PreAuthorize("hasAnyRole('ADMIN', 'MEDECIN')")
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
    @PreAuthorize("hasRole('ADMIN')")
    public List<DossieMedicaleResponse> getDossiersParCabinet(@PathVariable java.util.UUID cabinetId) {
        return dossiemedicalservice.getDossiersParCabinet(cabinetId);
    }

    @GetMapping("/medecin/list/page")
    @PreAuthorize("hasAnyRole('MEDECIN' , 'ADMIN')")
    public PageResponse<DossieMedicaleResponse> getDossiersParMedecinPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Medecin medecin = currentMedecinProvider.getCurrentMedecin();
        return dossiemedicalservice.getDossiersParMedecinPage(medecin, page, size);
    }

    @GetMapping("/cabinet/list/page")
    @PreAuthorize("hasRole('ADMIN')")
    public PageResponse<DossieMedicaleResponse> getDossiersDuCabinetPage(
            @RequestParam java.util.UUID cabinetId,
            @AuthenticationPrincipal UserDetails userdetail,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return dossiemedicalservice.getDossiersDuCabinetParAdminPage(
                getCurrentUser(userdetail), cabinetId, page, size);
    }

    @GetMapping("/secretaire/list/page")
    @PreAuthorize("hasRole('SECRETAIRE')")
    public PageResponse<DossieMedicaleResponse> getDossiersDeMonCabinetPage(
            @AuthenticationPrincipal UserDetails userdetail,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return dossiemedicalservice.getDossiersDuCabinetParSecretairePage(
                getCurrentUser(userdetail), page, size);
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

    /**
     * Upload d'un dossier complet de documents médicaux pour un dossier donné.
     * Les fichiers sont envoyés en multipart sous le nom "files".
     */
    @PostMapping(value = "/{id}/folder", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('ADMIN' , 'SECRETAIRE' , 'MEDECIN')")
    public DossieMedicaleResponse uploadFolder(
            @PathVariable UUID id,
            @RequestParam("files") List<MultipartFile> files,
            @AuthenticationPrincipal UserDetails userdetail
    ) throws IOException {
        return dossiemedicalservice.uploadFolder(getCurrentUser(userdetail), id, files);
    }


    private User getCurrentUser(UserDetails userConect) {
        if (userConect == null) {
            throw new RessourceNotFoundException("Utilisateur introuvable ");
        }
        com.OS.ClinicOs.user.entity.User user = dossiemedicalservice
                .findUserByEmail(userConect.getUsername());
        if (user == null) {
            throw new RessourceNotFoundException(
                    "Utilisateur introuvable : " + userConect.getUsername()
            );
        }
        return user;
    }
}
