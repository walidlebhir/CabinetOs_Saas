package com.OS.ClinicOs.secretaire.api;

import org.springframework.security.access.prepost.PreAuthorize;
import com.OS.ClinicOs.secretaire.dto.AcountRequest;
import com.OS.ClinicOs.secretaire.dto.SecrutaireRequest;
import com.OS.ClinicOs.secretaire.dto.SecrutaireResponse;
import com.OS.ClinicOs.secretaire.dto.UpdateSecrutaireRequest;
import com.OS.ClinicOs.secretaire.service.SecrutaireService;
import com.OS.ClinicOs.shared.dto.PageResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/Admin/api/secretaire")
@PreAuthorize("hasRole('ADMIN')")
public class SecratireAdminController {

    private final SecrutaireService secretaireService;

    public SecratireAdminController(SecrutaireService secretaireService) {
        this.secretaireService = secretaireService;
    }

    @PostMapping("/create")
    public SecrutaireResponse CreateSecretaire(
            @Valid @RequestBody SecrutaireRequest request
    ) {
        return this.secretaireService.CreateNewSecrutaire(request);
    }

    @GetMapping("/{id}")
    public SecrutaireResponse GetSecretaireById(@PathVariable UUID id) {
        return this.secretaireService.GetSecretaireById(id);
    }

    @GetMapping("/all")
    public List<SecrutaireResponse> GetAllSecretaires() {
        return this.secretaireService.GetAllSecretaires();
    }

    @GetMapping("/cabinet/{cabinetId}")
    public List<SecrutaireResponse> GetSecretairesByCabinet(@PathVariable UUID cabinetId) {
        return this.secretaireService.GetSecretairesByCabinet(cabinetId);
    }

    @GetMapping("/search/nom")
    public List<SecrutaireResponse> SearchByNom(@RequestParam String nom) {
        return this.secretaireService.SearchByNom(nom);
    }

    @GetMapping("/search/prenom")
    public List<SecrutaireResponse> SearchByPrenom(@RequestParam String prenom) {
        return this.secretaireService.SearchByPrenom(prenom);
    }

    @GetMapping("/search")
    public List<SecrutaireResponse> SearchByNomAndPrenom(
            @RequestParam String nom,
            @RequestParam String prenom
    ) {
        return this.secretaireService.SearchByNomAndPrenom(nom, prenom);
    }

    @GetMapping("/page")
    public PageResponse<SecrutaireResponse> searchSecretairesPage(
            @RequestParam(required = false) UUID cabinetId,
            @RequestParam(required = false) String nom,
            @RequestParam(required = false) String prenom,
            @RequestParam(name = "recherche", required = false) String recherche,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return this.secretaireService.searchSecretairesPage(cabinetId, nom, prenom, recherche, page, size);
    }

    @PutMapping("/update")
    public SecrutaireResponse UpdateSecretaire(
            @Valid @RequestBody UpdateSecrutaireRequest request
    ) {
        return this.secretaireService.UpdateSecretaire(request);
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> DeleteSecretaire(@PathVariable UUID id) {
        return this.secretaireService.DeleteSecretaire(id);
    }

    @PatchMapping("/restore/{id}")
    public ResponseEntity<String> RestoreSecretaire(@PathVariable UUID id) {
        return this.secretaireService.RestoreSecretaire(id);
    }

    @PostMapping("/account/create")
    public ResponseEntity<String> CreateSecretaireAccount(
            @Valid @RequestBody AcountRequest request
    ) {
        return this.secretaireService.CreateAcount(request);
    }
}
