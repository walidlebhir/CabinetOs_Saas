package com.OS.ClinicOs.Jobs.Services.OffresServiceImplemntation;

import com.OS.ClinicOs.Jobs.Dto.OffreRequest;
import com.OS.ClinicOs.Jobs.Dto.OffreResponse;
import com.OS.ClinicOs.Jobs.Dto.OffreUpdateRequest;
import com.OS.ClinicOs.Jobs.Entity.Enum.Status;
import com.OS.ClinicOs.Jobs.Entity.JobOffres;
import com.OS.ClinicOs.Jobs.Repository.JobOffresRepository;
import com.OS.ClinicOs.Jobs.Services.OffresServices;
import com.OS.ClinicOs.Jobs.utils.OffreMapping;
import com.OS.ClinicOs.cabinet.Entity.Cabinet;
import com.OS.ClinicOs.cabinet.Repository.CabinetRepository;
import com.OS.ClinicOs.shared.exception.exception_per.DatabaseConnexionException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.Entity.User;
import com.OS.ClinicOs.user.Repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class OffreServiceImp implements OffresServices {

    private  final JobOffresRepository joboffrerepository ;
    private  final CabinetRepository cabinetrepository ;
    private final UserRepository userrepository ;
    private  final OffreMapping offremaping ;


    public OffreServiceImp(
            JobOffresRepository joboffrerepository ,
            CabinetRepository cabinetrepo ,
            UserRepository userrepository ,
            OffreMapping offremaping
    ){
        this.joboffrerepository = joboffrerepository ;
        this.cabinetrepository = cabinetrepo ;
        this.userrepository = userrepository ;
        this.offremaping = offremaping ;

    }


    @Override
    @Transactional
    public OffreResponse CreateOffre(OffreRequest data) {
        try{
            // recuperation cabinet :

            Cabinet cabinet = this.cabinetrepository.findById(data.cabinetId())
                    .orElseThrow(()-> new RessourceNotFoundException("cabinet dont exite ") ) ;

            // recuperation user create :

            User user = this.userrepository.findById(data.createdById())
                    .orElseThrow(()-> new RessourceNotFoundException("user not found exception ")) ;


            // create offre :
            JobOffres newjoboffre = JobOffres.builder()
                    .titre(data.titre())
                    .description(data.description())
                    .specialite(data.specialite())
                    .contrattype(data.contrattype())
                    .city(data.city())
                    .status(data.status())
                    .deadline(data.deadline())
                    .cabinet(cabinet)
                    .createdBy(user)
                    .build();

            this.joboffrerepository.save(newjoboffre) ;

            return this.offremaping.mappingOffreResponse(newjoboffre) ;

        }catch (DatabaseConnexionException e ){
            throw new DatabaseConnexionException("problemme conexion database ");
        }
    }

    @Override
    public OffreResponse GetOffreById(UUID id) {
        try{
            // gett offre byid :
            return  null  ;

        }catch(DatabaseConnexionException e ){
            System.out.println("excception database ") ;
            throw  new DatabaseConnexionException();

        }


    }

    @Override
    public List<OffreResponse> GetAllOffres() {
        return List.of();
    }

    @Override
    public List<OffreResponse> GetOffresByCabinet(UUID cabinetId) {
        return List.of();
    }

    @Override
    public List<OffreResponse> GetOffresByStatus(Status status) {
        return List.of();
    }

    @Override
    public OffreResponse UpdateOffre(UUID id, OffreUpdateRequest data) {
        return null;
    }

    @Override
    public OffreResponse UpdateOffreStatus(UUID id, Status status) {
        return null;
    }

    @Override
    public ResponseEntity<String> DeleteOffre(UUID id) {
        return null;
    }

    @Override
    public long CountOffresByCabinet(UUID cabinetId) {
        return 0;
    }
}
