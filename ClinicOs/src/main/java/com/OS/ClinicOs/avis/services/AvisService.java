package com.OS.ClinicOs.avis.services;


import com.OS.ClinicOs.avis.Dto.AvisRequest;
import com.OS.ClinicOs.avis.Dto.AvisResponse;
import com.OS.ClinicOs.avis.Entity.Avis;
import com.OS.ClinicOs.avis.Entity.Enum.StatusAvis;
import com.OS.ClinicOs.avis.Repository.AvisRepository;
import com.OS.ClinicOs.patient.Entity.Patient;
import com.OS.ClinicOs.patient.Repository.PatientRepository;
import com.OS.ClinicOs.renezvous.Entity.Rendezvous;
import com.OS.ClinicOs.renezvous.Repository.RendezvousRepository;
import com.OS.ClinicOs.shared.exception.exception_per.DatabaseConnexionException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class AvisService {

    private  final AvisRepository avisrepository ;
    private final PatientRepository patientRepository ;
    private final RendezvousRepository rendezvousrepository ;


    public AvisService(
            AvisRepository avisrepository ,
            PatientRepository patientrepository ,
            RendezvousRepository rendezvousrepository
    ){
        this.avisrepository = avisrepository;
        this.patientRepository = patientrepository ;
        this.rendezvousrepository = rendezvousrepository ;
    }

    // create avis :

    @Transactional
    public AvisResponse CreateNewAvis(AvisRequest datarequest ){

        try{
            // recupartion patient :
            Patient patient = this.patientRepository.findById(datarequest.id_patient())
                    .orElseThrow(()-> new UsernameNotFoundException("user not found "));
            Rendezvous rendezvous = this.rendezvousrepository.findById(datarequest.rendezvous_id())
                    .orElseThrow(()->new RessourceNotFoundException("rendez vous dont existe ")) ;

            Avis new_avis = Avis.builder()
                    .patient(patient)
                    .rendezvous(rendezvous)
                    .commentaire(datarequest.commantaire())
                    .status(StatusAvis.PUBLIE)
                    .build();

            this.avisrepository.save(new_avis);
            return  new AvisResponse(
                    "avis create withs succes " ,
                    new_avis.getId()
            );

        }catch (DatabaseConnexionException e ){

            throw  new DatabaseConnexionException("data base conexion erreur ") ;

        }

    }

    // lister avis par rendezvous
    public List<Avis> getAllavisByRendezVous(UUID id_rendezvous  ){
        try{
            List<Avis> avis = this.avisrepository.findAllByRendezvous_Id(id_rendezvous) ;
            return  avis ;
        }catch(DatabaseConnexionException e ){
            throw  new DatabaseConnexionException("data base conexion erreur ");
        }
    }


    // delete avis
    @Transactional
    public AvisResponse deleteAvis(UUID id_avis ){
        try{
            this.avisrepository.deleteById(id_avis);
            return  new AvisResponse(
                    "this avis is delete " ,
                    id_avis
            );

        }catch(DatabaseConnexionException e ){
            throw new DatabaseConnexionException("database erreur conexion ") ;

        }

    }




}
