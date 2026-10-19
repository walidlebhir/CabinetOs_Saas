package com.OS.ClinicOs.dossierMedical.services;


import com.OS.ClinicOs.dossierMedical.Repository.DossiermedicalRepository;
import com.OS.ClinicOs.dossierMedical.Repository.OrdonnanceRepository;
import com.OS.ClinicOs.medecin.Repository.MedecinRepository;
import com.OS.ClinicOs.patient.Repository.PatientRepository;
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
