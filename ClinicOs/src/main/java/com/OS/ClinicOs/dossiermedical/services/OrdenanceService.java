package com.OS.ClinicOs.dossiermedical.services;


import com.OS.ClinicOs.dossiermedical.repository.DossiermedicalRepository;
import com.OS.ClinicOs.dossiermedical.repository.OrdonnanceRepository;
import com.OS.ClinicOs.medecin.repository.MedecinRepository;
import com.OS.ClinicOs.patient.repository.PatientRepository;
import org.springframework.stereotype.Service;

@Service
public class OrdenanceService {

    private final OrdonnanceRepository ordenancerepository ;
    private final PatientRepository patientrepository ;
    private final MedecinRepository medecinRepositrory ;
    private  final DossiermedicalRepository dossiermedicalerepository ;


    public OrdenanceService(
            OrdonnanceRepository ordonancerepo ,
            DossiermedicalRepository dossiemedicalerepository ,
            MedecinRepository medecinrepository  ,
            PatientRepository patientrepository

    ){
        this.medecinRepositrory = medecinrepository ;
        this.patientrepository = patientrepository ;
        this.dossiermedicalerepository = dossiemedicalerepository ;
        this.ordenancerepository = ordonancerepo ;

    }


    /**
     * function :
     * --> create dossie odrdenance
     * ---> assosie au dossie medicale
     * --> modefication ordenance
     * ---> suprimer ordenance
     */


}
