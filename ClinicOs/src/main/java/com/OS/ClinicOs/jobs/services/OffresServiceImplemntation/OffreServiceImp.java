package com.OS.ClinicOs.jobs.services.OffresServiceImplemntation;

import com.OS.ClinicOs.jobs.dto.OffreRequest;
import com.OS.ClinicOs.jobs.dto.OffreResponse;
import com.OS.ClinicOs.jobs.entity.JobOffres;
import com.OS.ClinicOs.jobs.repository.JobOffresRepository;
import com.OS.ClinicOs.jobs.services.OffresServices;
import com.OS.ClinicOs.jobs.utils.OffreMapping;
import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.cabinet.repository.CabinetRepository;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.entity.User;
import com.OS.ClinicOs.user.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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
    }

    @Override
    public OffreResponse GetOffreById(UUID id) {
        JobOffres ofre = this.joboffrerepository.findById(id)
                .orElseThrow(()-> new RessourceNotFoundException("this joboffre not found ")) ;

        return  this.offremaping.mappingOffreResponse(ofre) ;
    }

    @Transactional(readOnly = true)
    @Override
    public Page<JobOffres> GetAllOffres(Pageable pageable) {

        return this.joboffrerepository.findAll(pageable);
    }

}
