package com.OS.ClinicOs.admin;

import com.OS.ClinicOs.abonnement.Entity.Enum.StatusAbonnement;
import com.OS.ClinicOs.admin.api.AdminAbonnementApi;
import com.OS.ClinicOs.admin.api.AdminCabinetApi;
import com.OS.ClinicOs.admin.api.AdminUserApi;
import com.OS.ClinicOs.admin.dto.AdminAbonnementResponse;
import com.OS.ClinicOs.admin.dto.AdminCabinetDetailResponse;
import com.OS.ClinicOs.admin.dto.AdminCabinetResponse;
import com.OS.ClinicOs.admin.dto.AdminDashboardResponse;
import com.OS.ClinicOs.admin.dto.AdminPlanResponse;
import com.OS.ClinicOs.admin.dto.AdminUserResponse;
import com.OS.ClinicOs.admin.dto.AdminUsersStatsResponse;
import com.OS.ClinicOs.admin.services.AdminAbonnementService;
import com.OS.ClinicOs.admin.services.AdminCabinetService;
import com.OS.ClinicOs.admin.services.AdminDashboardService;
import com.OS.ClinicOs.admin.services.AdminUserService;
import com.OS.ClinicOs.cabinet.Entity.Enum.Status;
import com.OS.ClinicOs.shared.dto.PageResponse;
import com.OS.ClinicOs.user.Entity.Enum.Role;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminControllersTest {

    @Mock private AdminAbonnementService adminAbonnementService;
    @Mock private AdminCabinetService adminCabinetService;
    @Mock private AdminDashboardService adminDashboardService;
    @Mock private AdminUserService adminUserService;

    private AdminAbonnementApi abonnementApi;
    private AdminCabinetApi cabinetApi;
    private AdminUserApi userApi;
    private UserDetails userConnecte;

    @BeforeEach
    void setUp() {
        abonnementApi = new AdminAbonnementApi(adminAbonnementService);
        cabinetApi = new AdminCabinetApi(adminCabinetService, adminDashboardService);
        userApi = new AdminUserApi(adminUserService);
        userConnecte = mock(UserDetails.class);
    }

    @Test
    void adminAbonnementApi_getTousLesPlans_delegue() {
        List<AdminPlanResponse> plans = List.of(mock(AdminPlanResponse.class));
        when(adminAbonnementService.getTousLesPlans(userConnecte)).thenReturn(plans);

        assertSame(plans, abonnementApi.getTousLesPlans(userConnecte));
        verify(adminAbonnementService).getTousLesPlans(userConnecte);
    }

    @Test
    void adminAbonnementApi_getTousLesAbonnements_delegue() {
        UUID cabinetId = UUID.randomUUID();
        List<AdminAbonnementResponse> abonnements = List.of(mock(AdminAbonnementResponse.class));
        when(adminAbonnementService.getTousLesAbonnements(
                StatusAbonnement.ACTIF, "PRO", cabinetId, "test", userConnecte))
                .thenReturn(abonnements);

        assertSame(abonnements, abonnementApi.getTousLesAbonnements(
                StatusAbonnement.ACTIF, "PRO", cabinetId, "test", userConnecte));
        verify(adminAbonnementService).getTousLesAbonnements(
                StatusAbonnement.ACTIF, "PRO", cabinetId, "test", userConnecte);
    }

    @Test
    void adminAbonnementApi_getAbonnementsDuPlan_delegue() {
        UUID planId = UUID.randomUUID();
        List<AdminAbonnementResponse> abonnements = List.of(mock(AdminAbonnementResponse.class));
        when(adminAbonnementService.getAbonnementsDuPlan(planId, userConnecte)).thenReturn(abonnements);

        assertSame(abonnements, abonnementApi.getAbonnementsDuPlan(planId, userConnecte));
        verify(adminAbonnementService).getAbonnementsDuPlan(planId, userConnecte);
    }

    @Test
    void adminCabinetApi_getStatistiquesGlobales_delegue() {
        AdminDashboardResponse response = mock(AdminDashboardResponse.class);
        when(adminDashboardService.getStatistiquesGlobales(userConnecte)).thenReturn(response);

        assertSame(response, cabinetApi.getStatistiquesGlobales(userConnecte));
        verify(adminDashboardService).getStatistiquesGlobales(userConnecte);
    }

    @Test
    void adminCabinetApi_getTousLesCabinets_delegue() {
        List<AdminCabinetResponse> cabinets = List.of(mock(AdminCabinetResponse.class));
        when(adminCabinetService.getTousLesCabinets(userConnecte)).thenReturn(cabinets);

        assertSame(cabinets, cabinetApi.getTousLesCabinets(userConnecte));
        verify(adminCabinetService).getTousLesCabinets(userConnecte);
    }

    @Test
    void adminCabinetApi_searchCabinets_delegue() {
        List<AdminCabinetResponse> cabinets = List.of(mock(AdminCabinetResponse.class));
        when(adminCabinetService.searchCabinets(Status.ACTIF, "Rabat", "Cardio", "test", userConnecte))
                .thenReturn(cabinets);

        assertSame(cabinets, cabinetApi.searchCabinets(Status.ACTIF, "Rabat", "Cardio", "test", userConnecte));
        verify(adminCabinetService).searchCabinets(Status.ACTIF, "Rabat", "Cardio", "test", userConnecte);
    }

    @Test
    void adminCabinetApi_getCabinetDetail_delegue() {
        UUID cabinetId = UUID.randomUUID();
        AdminCabinetDetailResponse response = mock(AdminCabinetDetailResponse.class);
        when(adminCabinetService.getCabinetDetail(cabinetId, userConnecte)).thenReturn(response);

        assertSame(response, cabinetApi.getCabinetDetail(cabinetId, userConnecte));
        verify(adminCabinetService).getCabinetDetail(cabinetId, userConnecte);
    }

    @Test
    void adminCabinetApi_activerCabinet_delegue() {
        UUID cabinetId = UUID.randomUUID();
        AdminCabinetResponse response = mock(AdminCabinetResponse.class);
        when(adminCabinetService.activerCabinet(cabinetId, userConnecte)).thenReturn(response);

        assertSame(response, cabinetApi.activerCabinet(cabinetId, userConnecte));
        verify(adminCabinetService).activerCabinet(cabinetId, userConnecte);
    }

    @Test
    void adminCabinetApi_suspendreCabinet_delegueEtRetourne200() {
        UUID cabinetId = UUID.randomUUID();
        AdminCabinetResponse response = mock(AdminCabinetResponse.class);
        when(adminCabinetService.suspendreCabinet(cabinetId, userConnecte)).thenReturn(response);

        ResponseEntity<AdminCabinetResponse> result = cabinetApi.suspendreCabinet(cabinetId, userConnecte);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertSame(response, result.getBody());
        verify(adminCabinetService).suspendreCabinet(cabinetId, userConnecte);
    }

    @Test
    void adminUserApi_getTousLesUsers_delegue() {
        PageResponse<AdminUserResponse> response = mock(PageResponse.class);
        when(adminUserService.getTousLesUsers(Role.MEDECIN, true, "test", 1, 10, userConnecte))
                .thenReturn(response);

        assertSame(response, userApi.getTousLesUsers(Role.MEDECIN, true, "test", 1, 10, userConnecte));
        verify(adminUserService).getTousLesUsers(Role.MEDECIN, true, "test", 1, 10, userConnecte);
    }

    @Test
    void adminUserApi_getUsersStats_delegue() {
        AdminUsersStatsResponse response = mock(AdminUsersStatsResponse.class);
        when(adminUserService.getUsersStats(userConnecte)).thenReturn(response);

        assertSame(response, userApi.getUsersStats(userConnecte));
        verify(adminUserService).getUsersStats(userConnecte);
    }
}
