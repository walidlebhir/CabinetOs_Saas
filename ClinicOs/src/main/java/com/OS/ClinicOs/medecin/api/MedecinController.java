package com.OS.ClinicOs.medecin.api;

import com.OS.ClinicOs.Security.CurrentMedecinProvider;
import com.OS.ClinicOs.medecin.dto.MedecinResponse;
import com.OS.ClinicOs.medecin.dto.MedecinSelfUpdateRequest;
import com.OS.ClinicOs.medecin.entity.Medecin;
import com.OS.ClinicOs.medecin.services.Interface.MedecinService;
import com.OS.ClinicOs.shared.storage.FileStorageService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/medecin")
public class MedecinController {

    private final CurrentMedecinProvider currentMedecin;
    private final MedecinService medecinService;
    private final FileStorageService fileStorageService;

    public MedecinController(CurrentMedecinProvider currentMedecin, MedecinService medecinService, FileStorageService fileStorageService) {
        this.currentMedecin = currentMedecin;
        this.medecinService = medecinService;
        this.fileStorageService = fileStorageService;
    }

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('MEDECIN' , 'ADMIN')")
    public MedecinResponse GetMonProfil() {
        Medecin medecin = this.currentMedecin.getCurrentMedecin();
        return this.medecinService.GetMonProfil(medecin);
    }

    @PutMapping("/me")
    @PreAuthorize("hasAnyRole('MEDECIN' , 'ADMIN')")
    public MedecinResponse UpdateMonProfil(@RequestBody MedecinSelfUpdateRequest data) {
        Medecin medecin = this.currentMedecin.getCurrentMedecin();
        return this.medecinService.UpdateMonProfil(medecin, data);
    }

    @PostMapping(value = "/me/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('MEDECIN' , 'ADMIN')")
    public MedecinResponse UploadPhoto(@RequestParam("file") MultipartFile file) throws Exception {
        Medecin medecin = this.currentMedecin.getCurrentMedecin();
        String filename = this.fileStorageService.storeProfilePhoto(file);
        String url = this.fileStorageService.getUrlFor(filename);
        return this.medecinService.updatePhoto(medecin, url);
    }

    @DeleteMapping("/me/photo")
    @PreAuthorize("hasAnyRole('MEDECIN', 'ADMIN')")
    public ResponseEntity<?> DeletePhoto() {
        Medecin medecin = this.currentMedecin.getCurrentMedecin();
        MedecinResponse response = this.medecinService.updatePhoto(medecin, null);
        return ResponseEntity.ok(Map.of("message", "Photo de profil supprimee", "profile", response));
    }
}
