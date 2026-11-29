package com.OS.ClinicOs.home.services;

import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.cabinet.repository.CabinetRepository;
import com.OS.ClinicOs.home.dto.CabinetDetailResponse;
import com.OS.ClinicOs.home.dto.CabinetHomeResponse;
import com.OS.ClinicOs.home.dto.MedecinDetailResponse;
import com.OS.ClinicOs.home.dto.MedecinProfilDetailResponse;
import com.OS.ClinicOs.medecin.entity.Medecin;
import com.OS.ClinicOs.medecin.repository.MedecinRepository;
import com.OS.ClinicOs.planning.entity.Disponibilite_Medcin;
import com.OS.ClinicOs.planning.repository.DisponibiliteRepository;
import com.OS.ClinicOs.shared.dto.PageResponse;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.shared.pagination.PageRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class HomeService {

    private final CabinetRepository cabinetRepository ;
    private final MedecinRepository medecinRepository ;
    private final DisponibiliteRepository disponibiliteRepository ;

    public HomeService(CabinetRepository cabinetRepository,
                       MedecinRepository medecinRepository,
                       DisponibiliteRepository disponibiliteRepository){
        this.cabinetRepository = cabinetRepository ;
        this.medecinRepository = medecinRepository ;
        this.disponibiliteRepository = disponibiliteRepository ;
    }

    @Transactional(readOnly = true)
    public List<CabinetHomeResponse> getAllCabinets(){
        return this.cabinetRepository.findAll().stream()
                .map(this::toCabinetHomeResponse)
                .toList() ;
    }

    @Transactional(readOnly = true)
    public PageResponse<CabinetHomeResponse> getCabinetsPage(
            int page,
            int size,
            String ville,
            String specialite,
            String recherche
    ){
        return PageResponse.of(this.cabinetRepository.searchPublic(
                        normaliser(ville),
                        normaliser(specialite),
                        normaliser(recherche),
                        PageRequestFactory.of(page, size)))
                .map(this::toCabinetHomeResponse);
    }

    @Transactional(readOnly = true)
    public List<String> getSpecialites() {
        return this.cabinetRepository.findDistinctSpecialites();
    }

    private String normaliser(String valeur) {
        if (valeur == null) return null;
        String nettoye = valeur.trim();
        return nettoye.isEmpty() ? null : nettoye;
    }

    @Transactional(readOnly = true)
    public CabinetDetailResponse getCabinetWithMedecins(UUID cabinetId){
        Cabinet cabinet = this.cabinetRepository.findById(cabinetId)
                .orElseThrow(() -> new RessourceNotFoundException("cabinet not found with id : " + cabinetId)) ;
        List<MedecinDetailResponse> medecins = cabinet.getMedecins().stream()
                .map(this::toMedecinDetailResponse)
                .toList() ;
        return new CabinetDetailResponse(
                cabinet.getId() ,
                cabinet.getNom() ,
                cabinet.getSpecialite() ,
                cabinet.getVille() ,
                cabinet.getLocalisation() ,
                cabinet.getStatus() ,
                medecins
        );
    }

    private CabinetHomeResponse toCabinetHomeResponse(Cabinet cabinet){
        return new CabinetHomeResponse(
                cabinet.getId() ,
                cabinet.getNom() ,
                cabinet.getSpecialite() ,
                cabinet.getVille() ,
                cabinet.getLocalisation() ,
                cabinet.getStatus() ,
                cabinet.getMedecins().size() ,
                cabinet.getLatitude() ,
                cabinet.getLongitude()
        );
    }

    private MedecinDetailResponse toMedecinDetailResponse(Medecin medecin){
        return new MedecinDetailResponse(
                medecin.getId() ,
                medecin.getNom() ,
                medecin.getPrenom() ,
                medecin.getSpecialite() ,
                medecin.getNumeroOrder() ,
                medecin.getTeliphone() ,
                medecin.getBiographie() ,
                medecin.getAnneesExperience() ,
                medecin.getPhotoUrl()
        );
    }

    @Transactional(readOnly = true)
    public MedecinProfilDetailResponse getMedecinProfil(UUID medecinId){
        Medecin medecin = this.medecinRepository.findById(medecinId)
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Medecin introuvable avec l'id : " + medecinId
                ));

        List<MedecinProfilDetailResponse.DisponibiliteMedecinResponse> dispo = this.disponibiliteRepository
                .findByMedecin_Id(medecin.getId())
                .stream()
                .map(this::toDisponibiliteResponse)
                .toList();

        return new MedecinProfilDetailResponse(
                medecin.getId() ,
                medecin.getNom() ,
                medecin.getPrenom() ,
                medecin.getSpecialite() ,
                medecin.getNumeroOrder() ,
                medecin.getTeliphone() ,
                medecin.getBiographie() ,
                medecin.getAnneesExperience() ,
                medecin.getPhotoUrl() ,
                dispo
        );
    }

    private MedecinProfilDetailResponse.DisponibiliteMedecinResponse toDisponibiliteResponse(Disponibilite_Medcin d){
        return new MedecinProfilDetailResponse.DisponibiliteMedecinResponse(
                d.getId() ,
                d.getJoursemaine() ,
                d.getHeur_debut() ,
                d.getHeur_fin() ,
                d.getDure_creneau() ,
                d.getPause_debut() ,
                d.getPause_fin() ,
                d.getActif()
        );
    }
}
