package com.OS.ClinicOs.abonnement;

import com.OS.ClinicOs.abonnement.dto.AbonnementMessageResponse;
import com.OS.ClinicOs.abonnement.dto.AbonnementResponse;
import com.OS.ClinicOs.abonnement.dto.ChangerPlanRequest;
import com.OS.ClinicOs.abonnement.dto.PaiementResponse;
import com.OS.ClinicOs.abonnement.dto.PlanAbonnementResponse;
import com.OS.ClinicOs.abonnement.dto.QuotaUsageResponse;
import com.OS.ClinicOs.abonnement.entity.Enum.Periode;
import com.OS.ClinicOs.abonnement.controllers.AbonementController;
import com.OS.ClinicOs.abonnement.services.AbonementService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AbonementControllerTest {

    @Mock private AbonementService abonementService;

    private AbonementController controller;
    private UserDetails userConnecte;
    private UUID cabinetId;

    @BeforeEach
    void setUp() {
        controller = new AbonementController(abonementService);
        userConnecte = mock(UserDetails.class);
        cabinetId = UUID.randomUUID();
    }

    @Test
    void getPlansActifs_delegueAuService() {
        List<PlanAbonnementResponse> plans = List.of(mock(PlanAbonnementResponse.class));
        when(abonementService.getPlansActifs()).thenReturn(plans);

        assertSame(plans, controller.getPlansActifs());
        verify(abonementService).getPlansActifs();
    }

    @Test
    void getAbonnement_delegueAuService() {
        AbonnementResponse response = mock(AbonnementResponse.class);
        when(abonementService.getAbonnementParCabinet(cabinetId, userConnecte)).thenReturn(response);

        assertSame(response, controller.getAbonnement(cabinetId, userConnecte));
        verify(abonementService).getAbonnementParCabinet(cabinetId, userConnecte);
    }

    @Test
    void getHistorique_delegueAuService() {
        List<AbonnementResponse> responses = List.of(mock(AbonnementResponse.class));
        when(abonementService.getHistoriqueAbonnements(cabinetId, userConnecte)).thenReturn(responses);

        assertSame(responses, controller.getHistorique(cabinetId, userConnecte));
        verify(abonementService).getHistoriqueAbonnements(cabinetId, userConnecte);
    }

    @Test
    void getPaiements_delegueAuService() {
        List<PaiementResponse> paiements = List.of(mock(PaiementResponse.class));
        when(abonementService.getPaiementsParCabinet(cabinetId, userConnecte)).thenReturn(paiements);

        assertSame(paiements, controller.getPaiements(cabinetId, userConnecte));
        verify(abonementService).getPaiementsParCabinet(cabinetId, userConnecte);
    }

    @Test
    void getQuotaUsage_delegueAuService() {
        QuotaUsageResponse response = mock(QuotaUsageResponse.class);
        when(abonementService.getQuotaUsage(cabinetId, userConnecte)).thenReturn(response);

        assertSame(response, controller.getQuotaUsage(cabinetId, userConnecte));
        verify(abonementService).getQuotaUsage(cabinetId, userConnecte);
    }

    @Test
    void creerAbonnementGratuit_delegueAuService() {
        AbonnementResponse response = mock(AbonnementResponse.class);
        when(abonementService.creerAbonnementGratuit(cabinetId, userConnecte)).thenReturn(response);

        assertSame(response, controller.creerAbonnementGratuit(cabinetId, userConnecte));
        verify(abonementService).creerAbonnementGratuit(cabinetId, userConnecte);
    }

    @Test
    void changerPlan_delegueAuService() {
        ChangerPlanRequest request = new ChangerPlanRequest(UUID.randomUUID(), Periode.ANNUEL);
        AbonnementResponse response = mock(AbonnementResponse.class);
        when(abonementService.changerPlan(cabinetId, request, userConnecte)).thenReturn(response);

        assertSame(response, controller.changerPlan(cabinetId, request, userConnecte));
        verify(abonementService).changerPlan(cabinetId, request, userConnecte);
    }

    @Test
    void suspendre_delegueAuService() {
        AbonnementResponse response = mock(AbonnementResponse.class);
        when(abonementService.suspendreAbonnement(cabinetId, userConnecte)).thenReturn(response);

        assertSame(response, controller.suspendre(cabinetId, userConnecte));
        verify(abonementService).suspendreAbonnement(cabinetId, userConnecte);
    }

    @Test
    void reactiver_delegueAuService() {
        AbonnementResponse response = mock(AbonnementResponse.class);
        when(abonementService.reactiverAbonnement(cabinetId, userConnecte)).thenReturn(response);

        assertSame(response, controller.reactiver(cabinetId, userConnecte));
        verify(abonementService).reactiverAbonnement(cabinetId, userConnecte);
    }

    @Test
    void annuler_delegueAuService() {
        AbonnementMessageResponse response = mock(AbonnementMessageResponse.class);
        when(abonementService.annulerAbonnement(cabinetId, userConnecte)).thenReturn(response);

        assertSame(response, controller.annuler(cabinetId, userConnecte));
        verify(abonementService).annulerAbonnement(cabinetId, userConnecte);
    }

    @Test
    void expirer_delegueAuService() {
        AbonnementResponse response = mock(AbonnementResponse.class);
        when(abonementService.expirerAbonnement(cabinetId, userConnecte)).thenReturn(response);

        assertSame(response, controller.expirer(cabinetId, userConnecte));
        verify(abonementService).expirerAbonnement(cabinetId, userConnecte);
    }
}
