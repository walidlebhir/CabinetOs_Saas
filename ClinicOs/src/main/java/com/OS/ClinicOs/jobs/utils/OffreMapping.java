package com.OS.ClinicOs.jobs.utils;


import com.OS.ClinicOs.jobs.dto.OffreResponse;
import com.OS.ClinicOs.jobs.entity.JobOffres;
import org.springframework.stereotype.Component;

@Component
public class OffreMapping {


    public OffreResponse mappingOffreResponse(JobOffres objectoffre ){

        return  new OffreResponse(
                objectoffre.getId()  ,
                objectoffre.getTitre() ,
                objectoffre.getDescription() ,
                objectoffre.getSpecialite() ,
                objectoffre.getContrattype() ,
                objectoffre.getCity() ,
                objectoffre.getStatus() ,
                objectoffre.getDeadline() ,
                objectoffre.getCabinet().getId() ,
                objectoffre.getCabinet().getNom() ,
                objectoffre.getCreatedBy().getId()  ,
                objectoffre.getCreatedBy().getName() ,
                objectoffre.getCreatedAt()
        );

    }
}
