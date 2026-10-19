package com.OS.ClinicOs.admin.services;

import com.OS.ClinicOs.abonnement.Entity.Abonnement;
import com.OS.ClinicOs.abonnement.Entity.Enum.StatusAbonnement;
import com.OS.ClinicOs.abonnement.Repository.AbonnementRepository;
import com.OS.ClinicOs.abonnement.Repository.PaiementRepository;
import com.OS.ClinicOs.abonnement.Repository.PlanAbonnementRepository;
import com.OS.ClinicOs.admin.dto.AdminAbonnementResponse;
import com.OS.ClinicOs.admin.dto.AdminPlanResponse;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;


@Service
public class AdminAbonnementService {

    private static final String DEVISE = "MAD";

    private final AbonnementRepository abonnementRepository;
    private final PaiementRepository paiementRepository;
    private final PlanAbonnementRepository planAbonnementRepository;
    private final SuperAdminGuard superAdminGuard;

    public AdminAbonnementService(
            AbonnementRepository abonnementRepository,
            PaiementRepository paiementRepository,
            PlanAbonnementRepository planAbonnementRepository,
            SuperAdminGuard superAdminGuard
    ){
        this.abonnementRepository = abonnementRepository;
        this.paiementRepository = paiementRepository;
        this.planAbonnementRepository = planAbonnementRepository;
        this.superAdminGuard = superAdminGuard;
    }

    // tous les plans de la plateforme, avec leur nombre d'abonnes :
    @Transactional(readOnly = true)
    public List<AdminPlanResponse> getTousLesPlans(UserDetails userConnecte){
        this.superAdminGuard.verifier(userConnecte) ;

        return this.planAbonnementRepository.findAll()
                .stream()
                .map(plan -> new AdminPlanResponse(
                        plan.getId() ,
                        plan.getCode() ,
                        plan.getName() ,
                        plan.getDescription() ,
                        plan.getPrixMensuel() ,
                        plan.getPrixAnnuel() ,
                        plan.getMaxSecretaires() ,
                        plan.getMaxPatients() ,
                        plan.getMaxRdvMensuels() ,
                        plan.getFonctionnalites() ,
                        plan.isActif() ,
                        this.abonnementRepository.countByPlan_Id(plan.getId()) ,
                        this.abonnementRepository.countByPlan_IdAndStatus(plan.getId() , StatusAbonnement.ACTIF)
                ))
                .sorted(Comparator.comparing(AdminPlanResponse::prixMensuel))
                .toList() ;
    }

    // tous les abonnements de la plateforme :
    @Transactional(readOnly = true)
    public List<AdminAbonnementResponse> getTousLesAbonnements(
            StatusAbonnement statut ,
            String planCode ,
            UUID cabinetId ,
            String recherche ,
            UserDetails userConnecte
    ){
        this.superAdminGuard.verifier(userConnecte) ;

        return this.toResponses(this.abonnementRepository.searchForAdmin(
                statut ,
                this.normaliser(planCode) ,
                cabinetId ,
                this.normaliser(recherche)
        )) ;
    }

    // tous les abonnements souscrits pour un plan donne :
    @Transactional(readOnly = true)
    public List<AdminAbonnementResponse> getAbonnementsDuPlan(UUID planId , UserDetails userConnecte){
        this.superAdminGuard.verifier(userConnecte) ;

        boolean planExiste = this.planAbonnementRepository.existsById(planId) ;
        if(!planExiste){
            throw new RessourceNotFoundException("plan n'existe pas ") ;
        }

        return this.toResponses(this.abonnementRepository.findAllByPlan_IdForAdmin(planId)) ;
    }

    private List<AdminAbonnementResponse> toResponses(List<Abonnement> abonnements){
        Map<UUID , Long> paiementsParAbonnement = this.compterPaiements(abonnements) ;

        return abonnements
                .stream()
                .map(abonnement -> this.toResponse(abonnement , paiementsParAbonnement))
                .toList() ;
    }

    // un seul tour de base pour compter les paiements de toute la page :
    private Map<UUID , Long> compterPaiements(List<Abonnement> abonnements){
        List<UUID> ids = abonnements
                .stream()
                .map(Abonnement::getId)
                .toList() ;

        if(ids.isEmpty()){
            return Map.of() ;
        }

        return this.paiementRepository.countPaiementsByAbonnementIds(ids)
                .stream()
                .collect(Collectors.toMap(
                        ligne -> (UUID) ligne[0] ,
                        ligne -> (Long) ligne[1]
                )) ;
    }

    private AdminAbonnementResponse toResponse(Abonnement abonnement , Map<UUID , Long> paiementsParAbonnement){
        return new AdminAbonnementResponse(
                abonnement.getId() ,
                abonnement.getCabinet() != null ? abonnement.getCabinet().getId() : null ,
                abonnement.getCabinet() != null ? abonnement.getCabinet().getNom() : null ,
                abonnement.getCabinet() != null ? abonnement.getCabinet().getVille() : null ,
                abonnement.getPlan() != null ? abonnement.getPlan().getCode() : null ,
                abonnement.getPlan() != null ? abonnement.getPlan().getName() : null ,
                abonnement.getStatus() ,
                abonnement.getPlan() != null ? abonnement.getPlan().getPrixMensuel() : null ,
                DEVISE ,
                paiementsParAbonnement.getOrDefault(abonnement.getId() , 0L) ,
                abonnement.getDateDebut() ,
                abonnement.getDateFin() ,
                abonnement.getDateAnnulation() ,
                abonnement.getProchainFacturation() ,
                abonnement.getCreatedAt()
        ) ;
    }

    // un filtre vide ne doit pas restreindre la requete :
    private String normaliser(String valeur){
        if(valeur == null){
            return null ;
        }
        String taillee = valeur.trim() ;
        return taillee.isEmpty() ? null : taillee ;
    }
}
