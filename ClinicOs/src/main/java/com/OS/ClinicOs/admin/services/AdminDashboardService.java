package com.OS.ClinicOs.admin.services;

import com.OS.ClinicOs.abonnement.Entity.Abonnement;
import com.OS.ClinicOs.abonnement.Entity.Enum.StatusAbonnement;
import com.OS.ClinicOs.abonnement.Entity.Enum.StatusPayement;
import com.OS.ClinicOs.abonnement.Repository.AbonnementRepository;
import com.OS.ClinicOs.abonnement.Repository.PaiementRepository;
import com.OS.ClinicOs.admin.dto.AdminDashboardResponse;
import com.OS.ClinicOs.cabinet.Entity.Cabinet;
import com.OS.ClinicOs.cabinet.Entity.Enum.Status;
import com.OS.ClinicOs.cabinet.Repository.CabinetRepository;
import com.OS.ClinicOs.medecin.Repository.MedecinRepository;
import com.OS.ClinicOs.patient.Repository.PatientRepository;
import com.OS.ClinicOs.renezvous.Repository.RendezvousRepository;
import com.OS.ClinicOs.secretaire.Repository.SecretaireRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;


@Service
public class AdminDashboardService {

    private static final String DEVISE = "MAD";

    private final CabinetRepository cabinetRepository;
    private final MedecinRepository medecinRepository;
    private final SecretaireRepository secretaireRepository;
    private final PatientRepository patientRepository;
    private final RendezvousRepository rendezvousRepository;
    private final AbonnementRepository abonnementRepository;
    private final PaiementRepository paiementRepository;
    private final SuperAdminGuard superAdminGuard;

    public AdminDashboardService(
            CabinetRepository cabinetRepository,
            MedecinRepository medecinRepository,
            SecretaireRepository secretaireRepository,
            PatientRepository patientRepository,
            RendezvousRepository rendezvousRepository,
            AbonnementRepository abonnementRepository,
            PaiementRepository paiementRepository,
            SuperAdminGuard superAdminGuard
    ){
        this.cabinetRepository = cabinetRepository;
        this.medecinRepository = medecinRepository;
        this.secretaireRepository = secretaireRepository;
        this.patientRepository = patientRepository;
        this.rendezvousRepository = rendezvousRepository;
        this.abonnementRepository = abonnementRepository;
        this.paiementRepository = paiementRepository;
        this.superAdminGuard = superAdminGuard;
    }

    // statistiques globales de la plateforme pour le dashboard super admin :
    @Transactional(readOnly = true)
    public AdminDashboardResponse getStatistiquesGlobales(UserDetails userConnecte){
        this.superAdminGuard.verifier(userConnecte) ;

        LocalDate debutDuMois = LocalDate.now().withDayOfMonth(1) ;
        LocalDate finDuMois = debutDuMois.plusMonths(1).minusDays(1) ;
        LocalDate debut30Jours = LocalDate.now().minusDays(30) ;

        return new AdminDashboardResponse(
                this.cabinetRepository.count() ,
                this.cabinetRepository.countByStatus(Status.ACTIF) ,
                this.cabinetRepository.countByStatus(Status.INACTIF) ,
                this.medecinRepository.countByDeletedAtIsNull() ,
                this.secretaireRepository.countByDeletedAtIsNull() ,
                this.patientRepository.countByDeletedAtIsNull() ,
                this.rendezvousRepository.countByDeletedAtIsNull() ,
                this.rendezvousRepository.countByDateRendezvousBetweenAndDeletedAtIsNull(debutDuMois , finDuMois) ,
                this.rendezvousRepository.countByDateRendezvousBetweenAndDeletedAtIsNull(debut30Jours , finDuMois) ,
                this.abonnementRepository.countByStatus(StatusAbonnement.ACTIF) ,
                this.abonnementRepository.countByStatus(StatusAbonnement.SUSPENDU) ,
                this.abonnementRepository.countByStatus(StatusAbonnement.ANNULE) ,
                this.paiementRepository.sumMontantByStatus(StatusPayement.PAYE) ,
                DEVISE ,
                this.getRepartitionParVille() ,
                this.getRepartitionParPlan()
        ) ;
    }

    // le nombre de cabinets engages dans chaque plan payant :
    @Transactional(readOnly = true)
    public List<AdminDashboardResponse.RepartitionPlan> getRepartitionParPlan(UserDetails userConnecte){
        this.superAdminGuard.verifier(userConnecte) ;
        return this.getRepartitionParPlan() ;
    }

    private List<AdminDashboardResponse.RepartitionPlan> getRepartitionParPlan(){
        Map<String , List<Abonnement>> parPlan = this.abonnementRepository.findAllByStatus(StatusAbonnement.ACTIF)
                .stream()
                .filter(abonnement -> abonnement.getPlan() != null)
                .collect(Collectors.groupingBy(abonnement -> abonnement.getPlan().getCode())) ;

        return parPlan.entrySet()
                .stream()
                .map(entry -> {
                    Abonnement exemple = entry.getValue().get(0) ;
                    return new AdminDashboardResponse.RepartitionPlan(
                            entry.getKey() ,
                            exemple.getPlan().getName() ,
                            entry.getValue().size()
                    ) ;
                })
                .sorted(Comparator.comparingLong(AdminDashboardResponse.RepartitionPlan::nombreAbonnements).reversed())
                .toList() ;
    }

    // les villes qui concentrent le plus de cabinets :
    private List<AdminDashboardResponse.RepartitionVille> getRepartitionParVille(){
        return this.cabinetRepository.findAll()
                .stream()
                .filter(cabinet -> cabinet.getVille() != null && !cabinet.getVille().isBlank())
                .collect(Collectors.groupingBy(
                        cabinet -> cabinet.getVille().trim() ,
                        Collectors.counting()
                ))
                .entrySet()
                .stream()
                .map(entry -> new AdminDashboardResponse.RepartitionVille(entry.getKey() , entry.getValue()))
                .sorted(Comparator.comparingLong(AdminDashboardResponse.RepartitionVille::nombreCabinets).reversed())
                .limit(8)
                .toList() ;
    }
}
