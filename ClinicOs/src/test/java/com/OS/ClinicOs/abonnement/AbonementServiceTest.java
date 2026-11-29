package com.OS.ClinicOs.abonnement;

import com.OS.ClinicOs.abonnement.dto.AbonnementMessageResponse;
import com.OS.ClinicOs.abonnement.dto.AbonnementResponse;
import com.OS.ClinicOs.abonnement.dto.ChangerPlanRequest;
import com.OS.ClinicOs.abonnement.dto.PlanAbonnementResponse;
import com.OS.ClinicOs.abonnement.dto.QuotaUsageResponse;
import com.OS.ClinicOs.abonnement.entity.Abonnement;
import com.OS.ClinicOs.abonnement.entity.Paiement;
import com.OS.ClinicOs.abonnement.entity.Plan_Abonnement;
import com.OS.ClinicOs.abonnement.entity.Enum.Periode;
import com.OS.ClinicOs.abonnement.entity.Enum.StatusAbonnement;
import com.OS.ClinicOs.abonnement.repository.AbonnementRepository;
import com.OS.ClinicOs.abonnement.repository.PaiementRepository;
import com.OS.ClinicOs.abonnement.repository.PlanAbonnementRepository;
import com.OS.ClinicOs.abonnement.services.AbonementService;
import com.OS.ClinicOs.abonnement.tool.Mapper;
import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.cabinet.repository.CabinetRepository;
import com.OS.ClinicOs.renezvous.repository.RendezvousRepository;
import com.OS.ClinicOs.secretaire.repository.SecretaireRepository;
import com.OS.ClinicOs.shared.exception.exception_per.RegleMetierException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.entity.User;
import com.OS.ClinicOs.user.entity.Enum.Role;
import com.OS.ClinicOs.user.repository.UserRepository;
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
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class AbonementServiceTest {

    @Mock private AbonnementRepository abonnementRepository;
    @Mock private PlanAbonnementRepository planAbonnementRepository;
    @Mock private PaiementRepository paiementRepository;
    @Mock private CabinetRepository cabinetRepository;
    @Mock private UserRepository userRepository;
    @Mock private SecretaireRepository secretaireRepository;
    @Mock private RendezvousRepository rendezvousRepository;

    private AbonementService service;
    private UserDetails userConnecte;
    private UUID cabinetId;
    private Cabinet cabinet;

    @BeforeEach
    void setUp() {
        service = new AbonementService(
                abonnementRepository,
                planAbonnementRepository,
                paiementRepository,
                cabinetRepository,
                userRepository,
                secretaireRepository,
                rendezvousRepository,
                new Mapper()
        );
        userConnecte = mock(UserDetails.class);
        when(userConnecte.getUsername()).thenReturn("admin@test.com");
        cabinetId = UUID.randomUUID();
        cabinet = mock(Cabinet.class);
        when(cabinet.getId()).thenReturn(cabinetId);
    }

    private void stubAdminAutorise() {
        User user = mock(User.class);
        when(user.getRole()).thenReturn(Role.ADMIN);
        when(userRepository.findByEmailAndDeletedAtIsNull("admin@test.com")).thenReturn(user);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));
    }

    @Test
    void getPlansActifs_retourneLesPlansMappes() {
        Plan_Abonnement plan = mock(Plan_Abonnement.class);
        when(plan.getCode()).thenReturn("PRO");
        when(planAbonnementRepository.findAllByActifTrueOrderByPrixMensuelAsc()).thenReturn(List.of(plan));

        List<PlanAbonnementResponse> result = service.getPlansActifs();

        assertEquals(1, result.size());
        assertEquals("PRO", result.get(0).code());
    }

    @Test
    void getAbonnementParCabinet_retourneAbonnement() {
        stubAdminAutorise();
        Abonnement abonnement = mock(Abonnement.class);
        when(abonnement.getCabinet()).thenReturn(cabinet);
        when(abonnement.getStatus()).thenReturn(StatusAbonnement.ACTIF);
        when(abonnementRepository.findByCabinet_Id(cabinetId)).thenReturn(Optional.of(abonnement));

        AbonnementResponse result = service.getAbonnementParCabinet(cabinetId, userConnecte);

        assertNotNull(result);
        assertEquals(cabinetId, result.cabinetId());
        assertEquals(StatusAbonnement.ACTIF, result.status());
    }

    @Test
    void getAbonnementParCabinet_cabinetInexistant_leveException() {
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> service.getAbonnementParCabinet(cabinetId, userConnecte));
    }

    @Test
    void creerAbonnementGratuit_creeAbonnementActif() {
        stubAdminAutorise();
        when(abonnementRepository.existsByCabinet_IdAndStatus(cabinetId, StatusAbonnement.ACTIF)).thenReturn(false);
        Plan_Abonnement plan = mock(Plan_Abonnement.class);
        when(plan.getCode()).thenReturn("GRATUIT");
        when(planAbonnementRepository.findByCode("GRATUIT")).thenReturn(Optional.of(plan));

        AbonnementResponse result = service.creerAbonnementGratuit(cabinetId, userConnecte);

        assertNotNull(result);
        assertEquals(StatusAbonnement.ACTIF, result.status());
        verify(abonnementRepository).save(any(Abonnement.class));
    }

    @Test
    void creerAbonnementGratuit_abonnementDejaActif_leveException() {
        stubAdminAutorise();
        when(abonnementRepository.existsByCabinet_IdAndStatus(cabinetId, StatusAbonnement.ACTIF)).thenReturn(true);

        assertThrows(RegleMetierException.class,
                () -> service.creerAbonnementGratuit(cabinetId, userConnecte));
        verify(abonnementRepository, never()).save(any());
    }

    @Test
    void changerPlan_enregistreLePaiementEtMetAJourLAbonnement() {
        stubAdminAutorise();
        UUID planId = UUID.randomUUID();
        Plan_Abonnement plan = mock(Plan_Abonnement.class);
        when(plan.isActif()).thenReturn(true);
        when(plan.getPrixMensuel()).thenReturn(new BigDecimal("199.00"));
        when(planAbonnementRepository.findById(planId)).thenReturn(Optional.of(plan));

        Abonnement abonnement = mock(Abonnement.class);
        when(abonnement.getStatus()).thenReturn(StatusAbonnement.ACTIF);
        when(abonnementRepository.findByCabinet_Id(cabinetId)).thenReturn(Optional.of(abonnement));

        AbonnementResponse result = service.changerPlan(cabinetId, new ChangerPlanRequest(planId, Periode.MENSUEL), userConnecte);

        assertNotNull(result);
        verify(abonnement).setPlan(plan);
        verify(abonnement).setDateFin(any());
        verify(abonnementRepository).save(abonnement);
        verify(paiementRepository).save(any(Paiement.class));
    }

    @Test
    void changerPlan_planInactif_leveException() {
        stubAdminAutorise();
        UUID planId = UUID.randomUUID();
        Plan_Abonnement plan = mock(Plan_Abonnement.class);
        when(plan.isActif()).thenReturn(false);
        when(planAbonnementRepository.findById(planId)).thenReturn(Optional.of(plan));

        assertThrows(RegleMetierException.class,
                () -> service.changerPlan(cabinetId, new ChangerPlanRequest(planId, Periode.MENSUEL), userConnecte));
    }

    @Test
    void suspendreAbonnement_passeLeStatusASuspendu() {
        stubAdminAutorise();
        Abonnement abonnement = mock(Abonnement.class);
        when(abonnement.getStatus()).thenReturn(StatusAbonnement.ACTIF);
        when(abonnementRepository.findByCabinet_Id(cabinetId)).thenReturn(Optional.of(abonnement));

        AbonnementResponse result = service.suspendreAbonnement(cabinetId, userConnecte);

        assertNotNull(result);
        verify(abonnement).setStatus(StatusAbonnement.SUSPENDU);
        verify(abonnementRepository).save(abonnement);
    }

    @Test
    void reactiverAbonnement_nonSuspendu_leveException() {
        stubAdminAutorise();
        Abonnement abonnement = mock(Abonnement.class);
        when(abonnement.getStatus()).thenReturn(StatusAbonnement.ACTIF);
        when(abonnementRepository.findByCabinet_Id(cabinetId)).thenReturn(Optional.of(abonnement));

        assertThrows(RegleMetierException.class,
                () -> service.reactiverAbonnement(cabinetId, userConnecte));
    }

    @Test
    void annulerAbonnement_retourneMessageEtAnnule() {
        stubAdminAutorise();
        Abonnement abonnement = mock(Abonnement.class);
        when(abonnement.getStatus()).thenReturn(StatusAbonnement.ACTIF);
        when(abonnementRepository.findByCabinet_Id(cabinetId)).thenReturn(Optional.of(abonnement));

        AbonnementMessageResponse result = service.annulerAbonnement(cabinetId, userConnecte);

        assertNotNull(result);
        assertEquals("abonnement resilie avec succes ", result.message());
        verify(abonnement).setStatus(StatusAbonnement.ANNULE);
        verify(abonnement).setDateAnnulation(any());
    }

    @Test
    void getQuotaUsage_retourneTroisLignes() {
        stubAdminAutorise();
        Plan_Abonnement plan = mock(Plan_Abonnement.class);
        when(plan.getCode()).thenReturn("PRO");
        Abonnement abonnement = mock(Abonnement.class);
        when(abonnement.getPlan()).thenReturn(plan);
        when(abonnementRepository.findByCabinet_Id(cabinetId)).thenReturn(Optional.of(abonnement));

        when(secretaireRepository.countByCabinet_Id(cabinetId)).thenReturn(2L);
        when(rendezvousRepository.countDistinctPatientsByCabinet(cabinetId)).thenReturn(5L);
        when(rendezvousRepository.countByMedecin_Cabinet_IdAndDateRendezvousBetween(any(), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(10L);

        QuotaUsageResponse result = service.getQuotaUsage(cabinetId, userConnecte);

        assertEquals("PRO", result.planCode());
        assertEquals(3, result.lignes().size());
        assertEquals(2L, result.lignes().get(0).utilise());
        assertEquals(5L, result.lignes().get(1).utilise());
        assertEquals(10L, result.lignes().get(2).utilise());
    }

    @Test
    void verifierQuotaCabinet_quotaAtteint_leveException() {
        Plan_Abonnement plan = mock(Plan_Abonnement.class);
        when(plan.getMaxSecretaires()).thenReturn(1);
        Abonnement abonnement = mock(Abonnement.class);
        when(abonnement.getStatus()).thenReturn(StatusAbonnement.ACTIF);
        when(abonnement.getPlan()).thenReturn(plan);
        when(abonnementRepository.findByCabinet_Id(cabinetId)).thenReturn(Optional.of(abonnement));

        assertThrows(RegleMetierException.class,
                () -> service.verifierQuotaCabinet(cabinetId, 1, 0, 0));
        verify(rendezvousRepository, never()).countDistinctPatientsByCabinet(any());
    }

    @Test
    void verifierQuotaRendezVous_sousLaLimite_neLanceRien() {
        Plan_Abonnement plan = mock(Plan_Abonnement.class);
        when(plan.getMaxRdvMensuels()).thenReturn(100);
        Abonnement abonnement = mock(Abonnement.class);
        when(abonnement.getPlan()).thenReturn(plan);
        when(abonnementRepository.findByCabinet_Id(cabinetId)).thenReturn(Optional.of(abonnement));

        service.verifierQuotaRendezVous(cabinetId, 10L);
    }

    @Test
    void getHistoriqueAbonnements_retourneLaListe() {
        stubAdminAutorise();
        Abonnement abonnement = mock(Abonnement.class);
        when(abonnement.getCabinet()).thenReturn(cabinet);
        when(abonnementRepository.findAllByCabinet_IdOrderByCreatedAtDesc(cabinetId))
                .thenReturn(List.of(abonnement));

        List<AbonnementResponse> result = service.getHistoriqueAbonnements(cabinetId, userConnecte);

        assertEquals(1, result.size());
        assertEquals(cabinetId, result.get(0).cabinetId());
    }

    @Test
    void getPaiementsParCabinet_retourneLaListe() {
        stubAdminAutorise();
        when(paiementRepository.findAllByCabinet_IdOrderByDatePaiementDesc(cabinetId)).thenReturn(List.of(mock(Paiement.class)));

        assertEquals(1, service.getPaiementsParCabinet(cabinetId, userConnecte).size());
    }

    @Test
    void getCabinetAutorise_utilisateurMedecinRattache_autorise() {
        User user = mock(User.class);
        when(user.getRole()).thenReturn(Role.MEDECIN);
        when(userRepository.findByEmailAndDeletedAtIsNull("admin@test.com")).thenReturn(user);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));

        com.OS.ClinicOs.medecin.entity.Medecin medecin = mock(com.OS.ClinicOs.medecin.entity.Medecin.class);
        when(medecin.getCabinet()).thenReturn(cabinet);
        when(user.getMedecin()).thenReturn(medecin);

        Abonnement abonnement = mock(Abonnement.class);
        when(abonnement.getCabinet()).thenReturn(cabinet);
        when(abonnementRepository.findByCabinet_Id(cabinetId)).thenReturn(Optional.of(abonnement));

        assertNotNull(service.getAbonnementParCabinet(cabinetId, userConnecte));
    }

    @Test
    void getCabinetAutorise_utilisateurNonRattache_leveException() {
        User user = mock(User.class);
        when(user.getRole()).thenReturn(Role.PATIENT);
        when(userRepository.findByEmailAndDeletedAtIsNull(anyString())).thenReturn(user);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));
        when(user.getMedecin()).thenReturn(null);

        assertThrows(RessourceNotFoundException.class,
                () -> service.getAbonnementParCabinet(cabinetId, userConnecte));
    }
}
