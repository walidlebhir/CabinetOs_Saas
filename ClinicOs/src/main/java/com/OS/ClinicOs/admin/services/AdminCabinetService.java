package com.OS.ClinicOs.admin.services;

import com.OS.ClinicOs.abonnement.dto.PaiementResponse;
import com.OS.ClinicOs.abonnement.dto.PlanAbonnementResponse;
import com.OS.ClinicOs.abonnement.dto.QuotaUsageResponse;
import com.OS.ClinicOs.abonnement.entity.Abonnement;
import com.OS.ClinicOs.abonnement.entity.Paiement;
import com.OS.ClinicOs.abonnement.entity.Plan_Abonnement;
import com.OS.ClinicOs.abonnement.repository.AbonnementRepository;
import com.OS.ClinicOs.abonnement.repository.PaiementRepository;
import com.OS.ClinicOs.abonnement.repository.PlanAbonnementRepository;
import com.OS.ClinicOs.admin.dto.AdminCabinetDetailResponse;
import com.OS.ClinicOs.admin.dto.AdminCabinetResponse;
import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.cabinet.entity.Enum.Status;
import com.OS.ClinicOs.cabinet.repository.CabinetRepository;
import com.OS.ClinicOs.medecin.entity.Medecin;
import com.OS.ClinicOs.medecin.repository.MedecinRepository;
import com.OS.ClinicOs.renezvous.repository.RendezvousRepository;
import com.OS.ClinicOs.secretaire.entity.Secretaire;
import com.OS.ClinicOs.secretaire.repository.SecretaireRepository;
import com.OS.ClinicOs.shared.dto.PageResponse;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.shared.pagination.PageResponseFactory;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;


@Service
public class AdminCabinetService {

    private final CabinetRepository cabinetRepository;
    private final MedecinRepository medecinRepository;
    private final SecretaireRepository secretaireRepository;
    private final RendezvousRepository rendezvousRepository;
    private final AbonnementRepository abonnementRepository;
    private final PaiementRepository paiementRepository;
    private final PlanAbonnementRepository planAbonnementRepository;
    private final SuperAdminGuard superAdminGuard;

    public AdminCabinetService(
            CabinetRepository cabinetRepository,
            MedecinRepository medecinRepository,
            SecretaireRepository secretaireRepository,
            RendezvousRepository rendezvousRepository,
            AbonnementRepository abonnementRepository,
            PaiementRepository paiementRepository,
            PlanAbonnementRepository planAbonnementRepository,
            SuperAdminGuard superAdminGuard
    ){
        this.cabinetRepository = cabinetRepository;
        this.medecinRepository = medecinRepository;
        this.secretaireRepository = secretaireRepository;
        this.rendezvousRepository = rendezvousRepository;
        this.abonnementRepository = abonnementRepository;
        this.paiementRepository = paiementRepository;
        this.planAbonnementRepository = planAbonnementRepository;
        this.superAdminGuard = superAdminGuard;
    }

    // lister tous les cabinets de la plateforme :
    @Transactional(readOnly = true)
    public List<AdminCabinetResponse> getTousLesCabinets(UserDetails userConnecte){
        this.superAdminGuard.verifier(userConnecte) ;
        return this.cabinetRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList() ;
    }

    // lister les cabinets avec filtres (statut, ville, specialite, recherche libre) :
    @Transactional(readOnly = true)
    public List<AdminCabinetResponse> searchCabinets(
            Status statut ,
            String ville ,
            String specialite ,
            String recherche ,
            UserDetails userConnecte
    ){
        this.superAdminGuard.verifier(userConnecte) ;
        return this.cabinetRepository.searchForAdmin(
                        statut ,
                        this.normaliser(ville) ,
                        this.normaliser(specialite) ,
                        this.normaliser(recherche)
                )
                .stream()
                .map(this::toResponse)
                .toList() ;
    }

    @Transactional(readOnly = true)
    public PageResponse<AdminCabinetResponse> searchCabinetsPage(
            Status statut,
            String ville,
            String specialite,
            String recherche,
            int page,
            int size,
            UserDetails userConnecte
    ) {
        boolean hasFiltre = statut != null
                || this.normaliser(ville) != null
                || this.normaliser(specialite) != null
                || this.normaliser(recherche) != null;
        List<AdminCabinetResponse> cabinets = hasFiltre
                ? searchCabinets(statut, ville, specialite, recherche, userConnecte)
                : getTousLesCabinets(userConnecte);
        return PageResponseFactory.fromList(cabinets, page, size);
    }

    // consulter la fiche complete d'un cabinet :
    @Transactional(readOnly = true)
    public AdminCabinetDetailResponse getCabinetDetail(UUID cabinetId , UserDetails userConnecte){
        this.superAdminGuard.verifier(userConnecte) ;

        Cabinet cabinet = this.cabinetRepository.findById(cabinetId)
                .orElseThrow(() -> new RessourceNotFoundException("cabinet n'existe pas ")) ;

        Abonnement abonnement = this.abonnementRepository.findByCabinet_Id(cabinetId).orElse(null) ;
        Plan_Abonnement plan = abonnement != null ? abonnement.getPlan() : null ;

        List<AdminCabinetDetailResponse.AdminMedecinResponse> medecins = this.medecinRepository
                .findByCabinet_Id(cabinetId)
                .stream()
                .map(this::toMedecinResponse)
                .toList() ;

        List<AdminCabinetDetailResponse.AdminSecretaireResponse> secretaires = this.secretaireRepository
                .findByCabinet_Id(cabinetId)
                .stream()
                .map(this::toSecretaireResponse)
                .toList() ;

        List<PaiementResponse> derniersPaiements = this.paiementRepository
                .findAllByCabinet_IdOrderByDatePaiementDesc(cabinetId)
                .stream()
                .limit(5)
                .map(this::toPaiementResponse)
                .toList() ;

        return new AdminCabinetDetailResponse(
                this.toResponse(cabinet) ,
                cabinet.getStatus() ,
                medecins.isEmpty() ? null : medecins.get(0).email() ,
                cabinet.getLatitude() ,
                cabinet.getLongitude() ,
                medecins ,
                secretaires ,
                this.toQuota(cabinet , abonnement , plan) ,
                this.toPlanResponse(plan) ,
                derniersPaiements
        ) ;
    }

    // activer un cabinet :
    @Transactional
    public AdminCabinetResponse activerCabinet(UUID cabinetId , UserDetails userConnecte){
        return this.changerStatut(cabinetId , Status.ACTIF , userConnecte) ;
    }

    // suspendre un cabinet :
    @Transactional
    public AdminCabinetResponse suspendreCabinet(UUID cabinetId , UserDetails userConnecte){
        return this.changerStatut(cabinetId , Status.INACTIF , userConnecte) ;
    }

    private AdminCabinetResponse changerStatut(UUID cabinetId , Status status , UserDetails userConnecte){
        this.superAdminGuard.verifier(userConnecte) ;

        Cabinet cabinet = this.cabinetRepository.findById(cabinetId)
                .orElseThrow(() -> new RessourceNotFoundException("cabinet n'existe pas ")) ;

        cabinet.setStatus(status) ;
        this.cabinetRepository.save(cabinet) ;

        return this.toResponse(cabinet) ;
    }

    private QuotaUsageResponse toQuota(Cabinet cabinet , Abonnement abonnement , Plan_Abonnement plan){
        if(abonnement == null || plan == null){
            return new QuotaUsageResponse(cabinet.getId() , null , List.of()) ;
        }

        LocalDate debutDuMois = LocalDate.now().withDayOfMonth(1) ;
        LocalDate finDuMois = debutDuMois.plusMonths(1).minusDays(1) ;

        return new QuotaUsageResponse(
                cabinet.getId() ,
                plan.getCode() ,
                List.of(
                        new QuotaUsageResponse.QuotaLigne("SECRETAIRES" , "Secrétaires" ,
                                this.secretaireRepository.countByCabinet_Id(cabinet.getId()) , plan.getMaxSecretaires()) ,
                        new QuotaUsageResponse.QuotaLigne("PATIENTS" , "Patients" ,
                                this.rendezvousRepository.countDistinctPatientsByCabinet(cabinet.getId()) , plan.getMaxPatients()) ,
                        new QuotaUsageResponse.QuotaLigne("RDV" , "Rendez-vous / mois" ,
                                this.rendezvousRepository.countByMedecin_Cabinet_IdAndDateRendezvousBetween(
                                        cabinet.getId() , debutDuMois , finDuMois) , plan.getMaxRdvMensuels())
                )
        ) ;
    }

    private AdminCabinetResponse toResponse(Cabinet cabinet){
        Abonnement abonnement = this.abonnementRepository.findByCabinet_Id(cabinet.getId()).orElse(null) ;
        Plan_Abonnement plan = abonnement != null ? abonnement.getPlan() : null ;

        return new AdminCabinetResponse(
                cabinet.getId() ,
                cabinet.getNom() ,
                cabinet.getSpecialite() ,
                cabinet.getVille() ,
                cabinet.getLocalisation() ,
                cabinet.getStatus() ,
                cabinet.getAdmin() != null ? cabinet.getAdmin().getEmail() : null ,
                cabinet.getAdmin() != null ? cabinet.getAdmin().getName() : null ,
                this.medecinRepository.countByCabinet_Id(cabinet.getId()) ,
                this.secretaireRepository.countByCabinet_Id(cabinet.getId()) ,
                plan != null ? plan.getCode() : null ,
                abonnement != null ? abonnement.getStatus() : null ,
                cabinet.getCreatedAt()
        ) ;
    }

    private AdminCabinetDetailResponse.AdminMedecinResponse toMedecinResponse(Medecin medecin){
        return new AdminCabinetDetailResponse.AdminMedecinResponse(
                medecin.getId() ,
                medecin.getNom() ,
                medecin.getPrenom() ,
                medecin.getSpecialite() ,
                medecin.getTeliphone() ,
                medecin.getUser() != null ? medecin.getUser().getEmail() : null ,
                medecin.getPhotoUrl()
        ) ;
    }

    private AdminCabinetDetailResponse.AdminSecretaireResponse toSecretaireResponse(Secretaire secretaire){
        return new AdminCabinetDetailResponse.AdminSecretaireResponse(
                secretaire.getId() ,
                secretaire.getNom() ,
                secretaire.getPrenom() ,
                secretaire.getTeliphone() ,
                secretaire.getUser() != null ? secretaire.getUser().getEmail() : null
        ) ;
    }

    private PlanAbonnementResponse toPlanResponse(Plan_Abonnement plan){
        if(plan == null){
            return null ;
        }
        return new PlanAbonnementResponse(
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
                plan.isActif()
        ) ;
    }

    private PaiementResponse toPaiementResponse(Paiement paiement){
        return new PaiementResponse(
                paiement.getId() ,
                paiement.getAbonnement() != null ? paiement.getAbonnement().getId() : null ,
                paiement.getCabinet() != null ? paiement.getCabinet().getId() : null ,
                paiement.getStripePaymentId() ,
                paiement.getMontant() ,
                paiement.getDevis() ,
                paiement.getStatus() ,
                paiement.getDatePaiement()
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
