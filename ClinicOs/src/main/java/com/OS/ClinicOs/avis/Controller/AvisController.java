package com.OS.ClinicOs.avis.Controller;

import com.OS.ClinicOs.avis.Dto.AvisRequest;
import com.OS.ClinicOs.avis.Dto.AvisResponse;
import com.OS.ClinicOs.avis.Entity.Avis;
import com.OS.ClinicOs.avis.services.AvisService;
import lombok.Getter;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/avis")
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
    public List<Avis> getAllAvisByRendezvous(@PathVariable UUID id_rendezvous ){
        return  this.avisservice.getAllavisByRendezVous(id_rendezvous) ;
    }
}
