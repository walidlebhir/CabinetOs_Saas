package com.OS.ClinicOs.jobs.controllers;


import com.OS.ClinicOs.jobs.entity.JobOffres;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import com.OS.ClinicOs.jobs.dto.OffreRequest;
import com.OS.ClinicOs.jobs.dto.OffreResponse;
import com.OS.ClinicOs.jobs.services.OffresServices;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/joboofre")
@PreAuthorize("hasRole('ADMIN')")
public class JoboffreController {

    private  final OffresServices offreservice ;

    public JoboffreController(OffresServices offreservice ){
        this.offreservice = offreservice ;

    }

    // create new offre

    @PostMapping("/create")
    public OffreResponse CreatenewOffre(OffreRequest ofrerequest ){
        return  this.offreservice.CreateOffre(ofrerequest) ;
    }


    // recupartion de tout les jobs :
    @GetMapping("/get/all")
    public Page<JobOffres> getAlloffres(Pageable pageable){
        return  this.offreservice.GetAllOffres(pageable) ;

    }

}
