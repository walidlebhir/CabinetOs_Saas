package com.OS.ClinicOs.Jobs.Controllers;


import com.OS.ClinicOs.Jobs.Dto.OffreRequest;
import com.OS.ClinicOs.Jobs.Dto.OffreResponse;
import com.OS.ClinicOs.Jobs.Services.OffresServices;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/joboofre")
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
}
