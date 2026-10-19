package com.OS.ClinicOs.admin;

import com.OS.ClinicOs.abonnement.Entity.Abonnement;
import com.OS.ClinicOs.abonnement.Entity.Enum.StatusAbonnement;
import com.OS.ClinicOs.abonnement.Entity.Enum.StatusPayement;
import com.OS.ClinicOs.abonnement.Entity.Plan_Abonnement;
import com.OS.ClinicOs.abonnement.Repository.AbonnementRepository;
import com.OS.ClinicOs.abonnement.Repository.PaiementRepository;
import com.OS.ClinicOs.admin.dto.AdminDashboardResponse;
import com.OS.ClinicOs.admin.services.AdminDashboardService;
import com.OS.ClinicOs.admin.services.SuperAdminGuard;
import com.OS.ClinicOs.cabinet.Entity.Cabinet;
import com.OS.ClinicOs.cabinet.Entity.Enum.Status;
import com.OS.ClinicOs.cabinet.Repository.CabinetRepository;
import com.OS.ClinicOs.medecin.Repository.MedecinRepository;
import com.OS.ClinicOs.patient.Repository.PatientRepository;
import com.OS.ClinicOs.renezvous.Repository.RendezvousRepository;
import com.OS.ClinicOs.secretaire.Repository.SecretaireRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.security.core.userdetails.UserDetails;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class AdminDashboardServiceTest {

    @Mock private CabinetRepository cabinetRepository;
    @Mock private MedecinRepository medecinRepository;
    @Mock private SecretaireRepository secretaireRepository;
    @Mock private PatientRepository patientRepository;
    @Mock private RendezvousRepository rendezvousRepository;
    @Mock private AbonnementRepository abonnementRepository;
    @Mock private PaiementRepository paiementRepository;
    @Mock private SuperAdminGuard superAdminGuard;

    private AdminDashboardService service;
    private UserDetails userConnecte;

    @BeforeEach
    void setUp() {
        service = new AdminDashboardService(
                cabinetRepository,
                medecinRepository,
                secretaireRepository,
                patientRepository,
                rendezvousRepository,
                abonnementRepository,
                paiementRepository,
                superAdminGuard
        );
        userConnecte = mock(UserDetails.class);
    }

    @Test
    void getStatistiquesGlobales_agregeTousLesCompteurs() {
        when(cabinetRepository.count()).thenReturn(10L);
        when(cabinetRepository.countByStatus(Status.ACTIF)).thenReturn(7L);
        when(cabinetRepository.countByStatus(Status.INACTIF)).thenReturn(3L);
        when(medecinRepository.countByDeletedAtIsNull()).thenReturn(20L);
        when(secretaireRepository.countByDeletedAtIsNull()).thenReturn(15L);
        when(patientRepository.countByDeletedAtIsNull()).thenReturn(100L);
        when(rendezvousRepository.countByDeletedAtIsNull()).thenReturn(50L);
        when(rendezvousRepository.countByDateRendezvousBetweenAndDeletedAtIsNull(any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(5L);
        when(abonnementRepository.countByStatus(StatusAbonnement.ACTIF)).thenReturn(6L);
        when(abonnementRepository.countByStatus(StatusAbonnement.SUSPENDU)).thenReturn(1L);
        when(abonnementRepository.countByStatus(StatusAbonnement.ANNULE)).thenReturn(0L);
        when(paiementRepository.sumMontantByStatus(StatusPayement.PAYE)).thenReturn(new BigDecimal("1234.00"));

        Cabinet cabinet = mock(Cabinet.class);
        when(cabinet.getVille()).thenReturn("Casablanca");
        when(cabinetRepository.findAll()).thenReturn(List.of(cabinet));

        Abonnement abonnement = mock(Abonnement.class);
        Plan_Abonnement plan = mock(Plan_Abonnement.class);
        when(plan.getCode()).thenReturn("PRO");
        when(plan.getName()).thenReturn("Professionnel");
        when(abonnement.getPlan()).thenReturn(plan);
        when(abonnementRepository.findAllByStatus(StatusAbonnement.ACTIF)).thenReturn(List.of(abonnement));

        AdminDashboardResponse result = service.getStatistiquesGlobales(userConnecte);

        assertNotNull(result);
        verify(superAdminGuard).verifier(userConnecte);
        verify(cabinetRepository).count();
    }

    @Test
    void getRepartitionParPlan_regroupeLesAbonnementsActifs() {
        Plan_Abonnement plan = mock(Plan_Abonnement.class);
        when(plan.getCode()).thenReturn("PRO");
        when(plan.getName()).thenReturn("Professionnel");
        Abonnement premier = mock(Abonnement.class);
        Abonnement second = mock(Abonnement.class);
        when(premier.getPlan()).thenReturn(plan);
        when(second.getPlan()).thenReturn(plan);
        when(abonnementRepository.findAllByStatus(StatusAbonnement.ACTIF))
                .thenReturn(List.of(premier, second));

        List<AdminDashboardResponse.RepartitionPlan> result = service.getRepartitionParPlan(userConnecte);

        assertEquals(1, result.size());
        assertEquals(2L, result.get(0).nombreAbonnements());
        verify(superAdminGuard).verifier(userConnecte);
    }

    @Test
    void getStatistiquesGlobales_ignoreLesAbonnementsSansPlan() {
        when(abonnementRepository.findAllByStatus(StatusAbonnement.ACTIF))
                .thenReturn(List.of(mock(Abonnement.class)));
        when(cabinetRepository.findAll()).thenReturn(List.of());
        when(paiementRepository.sumMontantByStatus(eq(StatusPayement.PAYE))).thenReturn(BigDecimal.ZERO);

        assertNotNull(service.getStatistiquesGlobales(userConnecte));
    }
}
