package com.OS.ClinicOs.abonnement.services;


import com.OS.ClinicOs.abonnement.Dto.AbonnementMessageResponse;
import com.OS.ClinicOs.abonnement.Dto.AbonnementResponse;
import com.OS.ClinicOs.abonnement.Dto.ChangerPlanRequest;
import com.OS.ClinicOs.abonnement.Dto.PaiementResponse;
import com.OS.ClinicOs.abonnement.Dto.PlanAbonnementResponse;
import com.OS.ClinicOs.abonnement.Dto.QuotaUsageResponse;
import com.OS.ClinicOs.abonnement.Entity.Abonnement;
import com.OS.ClinicOs.abonnement.Entity.Paiement;
import com.OS.ClinicOs.abonnement.Entity.Plan_Abonnement;
import com.OS.ClinicOs.abonnement.Entity.Enum.Periode;
import com.OS.ClinicOs.abonnement.Entity.Enum.StatusAbonnement;
import com.OS.ClinicOs.abonnement.Entity.Enum.StatusPayement;
import com.OS.ClinicOs.abonnement.Repository.AbonnementRepository;
import com.OS.ClinicOs.abonnement.Repository.PaiementRepository;
import com.OS.ClinicOs.abonnement.Repository.PlanAbonnementRepository;
import com.OS.ClinicOs.cabinet.Entity.Cabinet;
import com.OS.ClinicOs.cabinet.Repository.CabinetRepository;
import com.OS.ClinicOs.renezvous.Repository.RendezvousRepository;
import com.OS.ClinicOs.secretaire.Repository.SecretaireRepository;
import com.OS.ClinicOs.shared.exception.exception_per.RegleMetierException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.Entity.User;
import com.OS.ClinicOs.user.Entity.Enum.Role;
import com.OS.ClinicOs.user.Repository.UserRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;


@Service
public class AbonementService {

    private final AbonnementRepository abonnementRepository;
    private final PlanAbonnementRepository planAbonnementRepository;
    private final PaiementRepository paiementRepository;
    private final CabinetRepository cabinetRepository;
    private final UserRepository userRepository;
    private final SecretaireRepository secretaireRepository;
    private final RendezvousRepository rendezvousRepository;

    private static final String DEVISE = "MAD";
    private static final String CODE_PLAN_GRATUIT = "GRATUIT";

    public AbonementService(
            AbonnementRepository abonnementRepository,
            PlanAbonnementRepository planAbonnementRepository,
            PaiementRepository paiementRepository,
            CabinetRepository cabinetRepository,
            UserRepository userRepository,
            SecretaireRepository secretaireRepository,
            RendezvousRepository rendezvousRepository
    ){
        this.abonnementRepository = abonnementRepository;
        this.planAbonnementRepository = planAbonnementRepository;
        this.paiementRepository = paiementRepository;
        this.cabinetRepository = cabinetRepository;
        this.userRepository = userRepository;
        this.secretaireRepository = secretaireRepository;
        this.rendezvousRepository = rendezvousRepository;
    }

    // lister les plans disponibles publiquement :
    @Transactional(readOnly = true)
    public List<PlanAbonnementResponse> getPlansActifs(){
        return this.planAbonnementRepository.findAllByActifTrueOrderByPrixMensuelAsc()
                .stream()
                .map(this::toPlanResponse)
                .toList() ;
    }

    // consulter l'abonnement d'un cabinet :
    @Transactional(readOnly = true)
    public AbonnementResponse getAbonnementParCabinet(UUID cabinetId , UserDetails userConnecte){
        Cabinet cabinet = this.getCabinetAutorise(cabinetId , userConnecte) ;
        Abonnement abonnement = this.abonnementRepository.findByCabinet_Id(cabinet.getId())
                .orElseThrow(() -> new RessourceNotFoundException("aucun abonnement pour ce cabinet ")) ;
        return this.toResponse(abonnement) ;
    }

    // lister les factures d'un cabinet :
    @Transactional(readOnly = true)
    public List<PaiementResponse> getPaiementsParCabinet(UUID cabinetId , UserDetails userConnecte){
        Cabinet cabinet = this.getCabinetAutorise(cabinetId , userConnecte) ;
        return this.paiementRepository.findAllByCabinet_IdOrderByDatePaiementDesc(cabinet.getId())
                .stream()
                .map(this::toPaiementResponse)
                .toList() ;
    }

    // creer l'abonnement gratuit a l'inscription du cabinet :
    @Transactional
    public AbonnementResponse creerAbonnementGratuit(UUID cabinetId , UserDetails userConnecte){
        Cabinet cabinet = this.getCabinetAutorise(cabinetId , userConnecte) ;

        if(this.abonnementRepository.existsByCabinet_IdAndStatus(cabinet.getId() , StatusAbonnement.ACTIF)){
            throw new RegleMetierException("ce cabinet possède déjà un abonnement actif ") ;
        }

        Plan_Abonnement plan = this.planAbonnementRepository.findByCode(CODE_PLAN_GRATUIT)
                .orElseThrow(() -> new RegleMetierException("le plan gratuit n'est pas configuré ")) ;

        LocalDateTime now = LocalDateTime.now() ;

        Abonnement abonnement = Abonnement.builder()
                .cabinet(cabinet)
                .plan(plan)
                .status(StatusAbonnement.ACTIF)
                .dateDebut(now)
                .build() ;

        this.abonnementRepository.save(abonnement) ;

        return this.toResponse(abonnement) ;
    }


    // changer de plan : le plan gratuit n'est pas considere comme un upgrade :
    @Transactional
    public AbonnementResponse changerPlan(UUID cabinetId , ChangerPlanRequest request , UserDetails userConnecte){
        Cabinet cabinet = this.getCabinetAutorise(cabinetId , userConnecte) ;

        Plan_Abonnement nouveauPlan = this.planAbonnementRepository.findById(request.planId())
                .orElseThrow(() -> new RessourceNotFoundException("le plan demande n'existe pas ")) ;

        if(!nouveauPlan.isActif()){
            throw new RegleMetierException("ce plan n'est plus disponible ") ;
        }

        Abonnement abonnement = this.abonnementRepository.findByCabinet_Id(cabinet.getId())
                .orElseThrow(() -> new RessourceNotFoundException("aucun abonnement pour ce cabinet ")) ;

        this.verifierTransition(abonnement , StatusAbonnement.ACTIF) ;

        BigDecimal montant = this.montantDuPlan(nouveauPlan , request.periode()) ;
        LocalDateTime now = LocalDateTime.now() ;
        LocalDateTime fin = this.dateFin(now , request.periode()) ;

        abonnement.setPlan(nouveauPlan) ;
        abonnement.setStatus(StatusAbonnement.ACTIF) ;
        abonnement.setDateDebut(now) ;
        abonnement.setDateFin(fin) ;
        abonnement.setProchainFacturation(fin) ;
        abonnement.setDateAnnulation(null) ;

        this.abonnementRepository.save(abonnement) ;

        if(montant.compareTo(BigDecimal.ZERO) > 0){
            this.enregistrerPaiement(abonnement , cabinet , montant , now) ;
        }

        return this.toResponse(abonnement) ;
    }

    // suspendre l'abonnement (impaye) :
    @Transactional
    public AbonnementResponse suspendreAbonnement(UUID cabinetId , UserDetails userConnecte){
        Abonnement abonnement = this.getAbonnementAutorise(cabinetId , userConnecte) ;
        this.verifierTransition(abonnement , StatusAbonnement.SUSPENDU) ;
        abonnement.setStatus(StatusAbonnement.SUSPENDU) ;
        this.abonnementRepository.save(abonnement) ;
        return this.toResponse(abonnement) ;
    }

    // reactiver un abonnement suspendu :
    @Transactional
    public AbonnementResponse reactiverAbonnement(UUID cabinetId , UserDetails userConnecte){
        Abonnement abonnement = this.getAbonnementAutorise(cabinetId , userConnecte) ;

        if(abonnement.getStatus() != StatusAbonnement.SUSPENDU){
            throw new RegleMetierException("seul un abonnement suspendu peut être réactivé ") ;
        }

        abonnement.setStatus(StatusAbonnement.ACTIF) ;
        this.abonnementRepository.save(abonnement) ;
        return this.toResponse(abonnement) ;
    }

    // resilier l'abonnement a la fin de la periode en cours :
    @Transactional
    public AbonnementMessageResponse annulerAbonnement(UUID cabinetId , UserDetails userConnecte){
        Abonnement abonnement = this.getAbonnementAutorise(cabinetId , userConnecte) ;
        this.verifierTransition(abonnement , StatusAbonnement.ANNULE) ;

        abonnement.setStatus(StatusAbonnement.ANNULE) ;
        abonnement.setDateAnnulation(LocalDateTime.now()) ;
        abonnement.setProchainFacturation(null) ;

        this.abonnementRepository.save(abonnement) ;

        return new AbonnementMessageResponse("abonnement resilie avec succes " , abonnement.getId()) ;
    }

    // marquer un abonnement comme expire (tache planifiee ou webhook) :
    @Transactional
    public AbonnementResponse expirerAbonnement(UUID cabinetId , UserDetails userConnecte){
        Abonnement abonnement = this.getAbonnementAutorise(cabinetId , userConnecte) ;
        this.verifierTransition(abonnement , StatusAbonnement.EXPIRE) ;
        abonnement.setStatus(StatusAbonnement.EXPIRE) ;
        abonnement.setProchainFacturation(null) ;
        this.abonnementRepository.save(abonnement) ;
        return this.toResponse(abonnement) ;
    }

    // verifier que le cabinet respecte les quotas de son plan :
    @Transactional(readOnly = true)
    public void verifierQuotaCabinet(UUID cabinetId , long nbSecretaires , long nbPatients , long nbRdvMensuels){
        Abonnement abonnement = this.abonnementRepository.findByCabinet_Id(cabinetId)
                .orElseThrow(() -> new RessourceNotFoundException("aucun abonnement pour ce cabinet ")) ;

        if(abonnement.getStatus() == StatusAbonnement.ANNULE || abonnement.getStatus() == StatusAbonnement.EXPIRE){
            throw new RegleMetierException("l'abonnement du cabinet n'est plus actif ") ;
        }

        Plan_Abonnement plan = abonnement.getPlan() ;
        if(plan == null){
            throw new RegleMetierException("l'abonnement n'est rattaché à aucun plan ") ;
        }

        this.verifierQuota("secretaires" , nbSecretaires , plan.getMaxSecretaires()) ;
        this.verifierQuota("patients" , nbPatients , plan.getMaxPatients()) ;
        this.verifierQuota("rendez-vous mensuels" , nbRdvMensuels , plan.getMaxRdvMensuels()) ;
    }

    // verifier le quota d'un seul usage :
    @Transactional(readOnly = true)
    public void verifierQuotaRendezVous(UUID cabinetId , long nbRdvDejaPris){
        Abonnement abonnement = this.abonnementRepository.findByCabinet_Id(cabinetId)
                .orElseThrow(() -> new RessourceNotFoundException("aucun abonnement pour ce cabinet ")) ;

        if(abonnement.getPlan() == null){
            throw new RegleMetierException("l'abonnement n'est rattaché à aucun plan ") ;
        }

        this.verifierQuota("rendez-vous mensuels" , nbRdvDejaPris , abonnement.getPlan().getMaxRdvMensuels()) ;
    }

    // lister tous les abonnements du cabinet, du plus recent au plus ancien :
    @Transactional(readOnly = true)
    public List<AbonnementResponse> getHistoriqueAbonnements(UUID cabinetId , UserDetails userConnecte){
        Cabinet cabinet = this.getCabinetAutorise(cabinetId , userConnecte) ;
        return this.abonnementRepository.findAllByCabinet_IdOrderByCreatedAtDesc(cabinet.getId())
                .stream()
                .map(this::toResponse)
                .toList() ;
    }

    // consommation du plan pour le mois en cours, alimente les barres d'utilisation du dashboard :
    @Transactional(readOnly = true)
    public QuotaUsageResponse getQuotaUsage(UUID cabinetId , UserDetails userConnecte){
        Cabinet cabinet = this.getCabinetAutorise(cabinetId , userConnecte) ;

        Abonnement abonnement = this.abonnementRepository.findByCabinet_Id(cabinet.getId())
                .orElseThrow(() -> new RessourceNotFoundException("aucun abonnement pour ce cabinet ")) ;

        Plan_Abonnement plan = abonnement.getPlan() ;
        if(plan == null){
            throw new RegleMetierException("l'abonnement n'est rattaché à aucun plan ") ;
        }

        LocalDate debutDuMois = LocalDate.now().withDayOfMonth(1) ;
        LocalDate finDuMois = debutDuMois.plusMonths(1).minusDays(1) ;

        long nbSecretaires = this.secretaireRepository.countByCabinet_Id(cabinet.getId()) ;
        long nbPatients = this.rendezvousRepository.countDistinctPatientsByCabinet(cabinet.getId()) ;
        long nbRdvDuMois = this.rendezvousRepository
                .countByMedecin_Cabinet_IdAndDateRendezvousBetween(cabinet.getId() , debutDuMois , finDuMois) ;

        return new QuotaUsageResponse(
                cabinet.getId() ,
                plan.getCode() ,
                List.of(
                        new QuotaUsageResponse.QuotaLigne("SECRETAIRES" , "Secrétaires" , nbSecretaires , plan.getMaxSecretaires()) ,
                        new QuotaUsageResponse.QuotaLigne("PATIENTS" , "Patients" , nbPatients , plan.getMaxPatients()) ,
                        new QuotaUsageResponse.QuotaLigne("RDV" , "Rendez-vous / mois" , nbRdvDuMois , plan.getMaxRdvMensuels())
                )
        ) ;
    }

    private void enregistrerPaiement(Abonnement abonnement , Cabinet cabinet , BigDecimal montant , LocalDateTime now){
        Paiement paiement = Paiement.builder()
                .abonnement(abonnement)
                .cabinet(cabinet)
                .montant(montant)
                .devis(DEVISE)
                .status(StatusPayement.EN_ATTENTE)
                .datePaiement(now)
                .build() ;

        this.paiementRepository.save(paiement) ;
    }

    private void verifierQuota(String libelle , long consomme , int maxAutorise){
        if(maxAutorise > 0 && consomme >= maxAutorise){
            throw new RegleMetierException("quota de " + libelle + " atteint pour le plan actuel (max " + maxAutorise + ") ") ;
        }
    }

    // les transitions autorisees : ACTIF <-> SUSPENDU, et passage vers ANNULE / EXPIRE :
    private void verifierTransition(Abonnement abonnement , StatusAbonnement cible){
        StatusAbonnement actuel = abonnement.getStatus() ;

        if(cible == StatusAbonnement.ANNULE || cible == StatusAbonnement.EXPIRE){
            if(actuel == StatusAbonnement.ANNULE || actuel == StatusAbonnement.EXPIRE){
                throw new RegleMetierException("cet abonnement est déjà " + actuel.name().toLowerCase()) ;
            }
            return ;
        }

        if(actuel != StatusAbonnement.ACTIF){
            throw new RegleMetierException("transition impossible de " + actuel.name() + " vers " + cible.name()) ;
        }
    }

    private BigDecimal montantDuPlan(Plan_Abonnement plan , Periode periode){
        return periode == Periode.ANNUEL ? plan.getPrixAnnuel() : plan.getPrixMensuel() ;
    }

    private LocalDateTime dateFin(LocalDateTime debut , Periode periode){
        return periode == Periode.ANNUEL ? debut.plusYears(1) : debut.plusMonths(1) ;
    }

    private Abonnement getAbonnementAutorise(UUID cabinetId , UserDetails userConnecte){
        Cabinet cabinet = this.getCabinetAutorise(cabinetId , userConnecte) ;
        return this.abonnementRepository.findByCabinet_Id(cabinet.getId())
                .orElseThrow(() -> new RessourceNotFoundException("aucun abonnement pour ce cabinet ")) ;
    }

    // un cabinet n'est accessible qu'a son admin, au medecin rattache ou a l'administrateur plateforme :
    private Cabinet getCabinetAutorise(UUID cabinetId , UserDetails userConnecte){
        Cabinet cabinet = this.cabinetRepository.findById(cabinetId)
                .orElseThrow(() -> new RessourceNotFoundException("cabinet n'existe pas ")) ;

        User user = this.userRepository.findByEmailAndDeletedAtIsNull(userConnecte.getUsername()) ;
        if(user == null){
            throw new RessourceNotFoundException("user n'existe pas ") ;
        }

        if(user.getRole() == Role.ADMIN){
            return cabinet ;
        }

        boolean estAdminDuCabinet = cabinet.getAdmin() != null
                && cabinet.getAdmin().getEmail().equals(user.getEmail()) ;

        boolean estMedecinDuCabinet = user.getMedecin() != null
                && user.getMedecin().getCabinet() != null
                && user.getMedecin().getCabinet().getId().equals(cabinetId) ;

        if(!estAdminDuCabinet && !estMedecinDuCabinet){
            throw new RessourceNotFoundException("cabinet n'existe pas pour ce compte ") ;
        }

        return cabinet ;
    }

    private AbonnementResponse toResponse(Abonnement abonnement){
        Plan_Abonnement plan = abonnement.getPlan() ;
        BigDecimal montant = plan != null ? plan.getPrixMensuel() : null ;

        return new AbonnementResponse(
                abonnement.getId() ,
                abonnement.getCabinet() != null ? abonnement.getCabinet().getId() : null ,
                plan != null ? plan.getCode() : null ,
                plan != null ? plan.getName() : null ,
                abonnement.getStatus() ,
                montant ,
                DEVISE ,
                abonnement.getDateDebut() ,
                abonnement.getDateFin() ,
                abonnement.getDateAnnulation() ,
                abonnement.getProchainFacturation()
        ) ;
    }

    private PlanAbonnementResponse toPlanResponse(Plan_Abonnement plan){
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
}
