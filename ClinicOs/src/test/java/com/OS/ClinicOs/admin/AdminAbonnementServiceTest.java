package com.OS.ClinicOs.admin;

import com.OS.ClinicOs.abonnement.entity.Abonnement;
import com.OS.ClinicOs.abonnement.entity.Enum.StatusAbonnement;
import com.OS.ClinicOs.abonnement.repository.AbonnementRepository;
import com.OS.ClinicOs.abonnement.repository.PaiementRepository;
import com.OS.ClinicOs.abonnement.repository.PlanAbonnementRepository;
import com.OS.ClinicOs.admin.dto.AdminAbonnementResponse;
import com.OS.ClinicOs.admin.dto.AdminPlanResponse;
import com.OS.ClinicOs.admin.services.AdminAbonnementService;
import com.OS.ClinicOs.admin.services.SuperAdminGuard;
import com.OS.ClinicOs.abonnement.entity.Plan_Abonnement;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.security.core.userdetails.UserDetails;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class AdminAbonnementServiceTest {

    @Mock private AbonnementRepository abonnementRepository;
    @Mock private PaiementRepository paiementRepository;
    @Mock private PlanAbonnementRepository planAbonnementRepository;
    @Mock private SuperAdminGuard superAdminGuard;



    private AdminAbonnementService service;
    private UserDetails userConnecte;

    @BeforeEach
    void setUp() {
        service = new AdminAbonnementService(
                abonnementRepository,
                paiementRepository,
                planAbonnementRepository,
                superAdminGuard
        );
        userConnecte = mock(UserDetails.class);
    }

    @Test
    void getTousLesPlans_retourneLesPlansAvecCompteurs() {
        Plan_Abonnement plan = mock(Plan_Abonnement.class);
        when(plan.getCode()).thenReturn("PRO");
        when(plan.getPrixMensuel()).thenReturn(new BigDecimal("199.00"));
        when(planAbonnementRepository.findAll()).thenReturn(List.of(plan));
        when(abonnementRepository.countByPlan_Id(any())).thenReturn(5L);
        when(abonnementRepository.countByPlan_IdAndStatus(any(), any())).thenReturn(3L);

        List<AdminPlanResponse> result = service.getTousLesPlans(userConnecte);

        assertEquals(1, result.size());
        assertEquals("PRO", result.get(0).code());
        assertEquals(5L, result.get(0).nombreAbonnements());
        assertEquals(3L, result.get(0).nombreAbonnementsActifs());
        verify(superAdminGuard).verifier(userConnecte);
    }

    @Test
    void getTousLesAbonnements_normaliseLesFiltresVides() {
        when(abonnementRepository.searchForAdmin(isNull(), isNull(), isNull(), isNull()))
                .thenReturn(List.of());

        List<AdminAbonnementResponse> result = service.getTousLesAbonnements(
                StatusAbonnement.ACTIF, "   ", null, "  ", userConnecte);

        assertTrue(result.isEmpty());
        verify(abonnementRepository).searchForAdmin(StatusAbonnement.ACTIF, null, null, null);
    }

    @Test
    void getTousLesAbonnements_compteLesPaiementsParAbonnement() {
        UUID abonnementId = UUID.randomUUID();
        Abonnement abonnement = mock(Abonnement.class);
        when(abonnement.getId()).thenReturn(abonnementId);
        when(abonnementRepository.searchForAdmin(any(), any(), any(), any())).thenReturn(List.of(abonnement));
        when(paiementRepository.countPaiementsByAbonnementIds(List.of(abonnementId)))
                .thenReturn(List.<Object[]>of(new Object[]{abonnementId, 4L}));

        List<AdminAbonnementResponse> result = service.getTousLesAbonnements(
                null, null, null, null, userConnecte);

        assertEquals(1, result.size());
        assertEquals(abonnementId, result.get(0).id());
        assertEquals(4L, result.get(0).nombrePaiements());
    }

    @Test
    void getAbonnementsDuPlan_planInexistant_lanceException() {
        UUID planId = UUID.randomUUID();
        when(planAbonnementRepository.existsById(planId)).thenReturn(false);

        assertThrows(RessourceNotFoundException.class,
                () -> service.getAbonnementsDuPlan(planId, userConnecte));
    }

    @Test
    void getAbonnementsDuPlan_retourneLesAbonnements() {
        UUID planId = UUID.randomUUID();
        when(planAbonnementRepository.existsById(planId)).thenReturn(true);
        when(abonnementRepository.findAllByPlan_IdForAdmin(planId)).thenReturn(List.of());

        assertTrue(service.getAbonnementsDuPlan(planId, userConnecte).isEmpty());
        verify(superAdminGuard).verifier(userConnecte);
    }
}
