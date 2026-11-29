package com.OS.ClinicOs.avis.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import com.OS.ClinicOs.avis.dto.AvisRequest;
import com.OS.ClinicOs.avis.dto.AvisResponse;
import com.OS.ClinicOs.avis.entity.Avis;
import com.OS.ClinicOs.avis.services.AvisService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/avis")
@PreAuthorize("hasRole('PATIENT')")
public class AvisController {

    private final AvisService avisservice ;

    public AvisController(AvisService avisservice ){
        this.avisservice = avisservice ;
    }

    @PostMapping("/craete/")
    public AvisResponse CreateNewAvis(@RequestBody AvisRequest datarequest ){
        return  this.avisservice.CreateNewAvis(datarequest) ;
    }

    @DeleteMapping("/delete/{id}")
    public AvisResponse deleteAvis(@PathVariable UUID id ){
        return  this.avisservice.deleteAvis(id) ;
    }

    @GetMapping("/get/all/{id_rendezvous}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MEDECIN', 'SECRETAIRE', 'PATIENT')")
    public List<Avis> getAllAvisByRendezvous(@PathVariable UUID id_rendezvous ){
        return  this.avisservice.getAllavisByRendezVous(id_rendezvous) ;
    }
}
