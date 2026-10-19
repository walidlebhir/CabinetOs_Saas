package com.OS.ClinicOs.cabinet;

import com.OS.ClinicOs.cabinet.APi.CabinetConfigApi;
import com.OS.ClinicOs.cabinet.APi.CabinetStaffApi;
import com.OS.ClinicOs.cabinet.Dto.CabinetEmailConfigRequest;
import com.OS.ClinicOs.cabinet.Dto.CabinetEmailConfigResponse;
import com.OS.ClinicOs.cabinet.Dto.CabinetInfoResponse;
import com.OS.ClinicOs.cabinet.Dto.CabinetRequestDto;
import com.OS.ClinicOs.cabinet.Dto.CabinetResponse;
import com.OS.ClinicOs.cabinet.Dto.CabinetStaffStatsResponse;
import com.OS.ClinicOs.cabinet.Dto.CabinetStaffUserResponse;
import com.OS.ClinicOs.cabinet.Entity.Enum.Status;
import com.OS.ClinicOs.cabinet.Services.CabinetConfigService;
import com.OS.ClinicOs.cabinet.Services.CabinetStaffService;
import com.OS.ClinicOs.shared.email.EmailService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CabinetControllersTest {

    @Mock private CabinetConfigService cabinetConfigService;
    @Mock private EmailService emailService;
    @Mock private CabinetStaffService cabinetStaffService;

    private CabinetConfigApi configApi;
    private CabinetStaffApi staffApi;
    private UserDetails userConnecte;
    private UUID cabinetId;

    @BeforeEach
    void setUp() {
        configApi = new CabinetConfigApi(cabinetConfigService, emailService);
        staffApi = new CabinetStaffApi(cabinetStaffService);
        userConnecte = mock(UserDetails.class);
        cabinetId = UUID.randomUUID();
    }

    @Test
    void createNewConfigCabinet_delegue() {
        CabinetRequestDto request = new CabinetRequestDto("Cabinet", "Cardio", "Rabat", Status.ACTIF, null, null, null);
        ResponseEntity<String> response = ResponseEntity.ok("ok");
        when(cabinetConfigService.CreateNewCabinet(request, userConnecte)).thenReturn(response);

        assertSame(response, configApi.CreateNewConfigCabinet(request, userConnecte));
        verify(cabinetConfigService).CreateNewCabinet(request, userConnecte);
    }

    @Test
    void showMesCabinets_delegue() {
        List<CabinetResponse> response = List.of(mock(CabinetResponse.class));
        when(cabinetConfigService.getMesCabinets(userConnecte)).thenReturn(response);

        assertSame(response, configApi.ShowMesCabinets(userConnecte));
        verify(cabinetConfigService).getMesCabinets(userConnecte);
    }

    @Test
    void showCabinet_delegue() {
        CabinetResponse response = mock(CabinetResponse.class);
        when(cabinetConfigService.getCabinet(cabinetId, userConnecte)).thenReturn(response);

        assertSame(response, configApi.ShowCabinet(cabinetId, userConnecte));
        verify(cabinetConfigService).getCabinet(cabinetId, userConnecte);
    }

    @Test
    void updateCabinet_delegue() {
        CabinetRequestDto request = new CabinetRequestDto("Cabinet", "Cardio", "Rabat", Status.ACTIF, null, null, null);
        ResponseEntity<String> response = ResponseEntity.ok("ok");
        when(cabinetConfigService.UpdateCabinet(cabinetId, request, userConnecte)).thenReturn(response);

        assertSame(response, configApi.UpdateCabinet(cabinetId, request, userConnecte));
        verify(cabinetConfigService).UpdateCabinet(cabinetId, request, userConnecte);
    }

    @Test
    void activerCabinet_delegue() {
        ResponseEntity<String> response = ResponseEntity.ok("ok");
        when(cabinetConfigService.ActiverCabinet(cabinetId, userConnecte)).thenReturn(response);

        assertSame(response, configApi.ActiverCabinet(cabinetId, userConnecte));
        verify(cabinetConfigService).ActiverCabinet(cabinetId, userConnecte);
    }

    @Test
    void desactiverCabinet_delegue() {
        ResponseEntity<String> response = ResponseEntity.ok("ok");
        when(cabinetConfigService.DesactiverCabinet(cabinetId, userConnecte)).thenReturn(response);

        assertSame(response, configApi.DesactiverCabinet(cabinetId, userConnecte));
        verify(cabinetConfigService).DesactiverCabinet(cabinetId, userConnecte);
    }

    @Test
    void configurerEmailCabinet_delegue() {
        CabinetEmailConfigRequest request = new CabinetEmailConfigRequest("smtp.test.com", 587, "user", "pass", "Nom", true);
        CabinetEmailConfigResponse response = mock(CabinetEmailConfigResponse.class);
        when(emailService.configurerEmailCabinet(userConnecte, cabinetId, request)).thenReturn(response);

        assertSame(response, configApi.ConfigurerEmailCabinet(cabinetId, request, userConnecte));
        verify(emailService).configurerEmailCabinet(userConnecte, cabinetId, request);
    }

    @Test
    void updateEmailCabinet_delegue() {
        CabinetEmailConfigRequest request = new CabinetEmailConfigRequest("smtp.test.com", 587, "user", "pass", "Nom", true);
        CabinetEmailConfigResponse response = mock(CabinetEmailConfigResponse.class);
        when(emailService.configurerEmailCabinet(userConnecte, cabinetId, request)).thenReturn(response);

        assertSame(response, configApi.UpdateEmailCabinet(cabinetId, request, userConnecte));
        verify(emailService).configurerEmailCabinet(userConnecte, cabinetId, request);
    }

    @Test
    void getEmailCabinet_delegue() {
        CabinetEmailConfigResponse response = mock(CabinetEmailConfigResponse.class);
        when(emailService.getConfigEmailCabinet(userConnecte, cabinetId)).thenReturn(response);

        assertSame(response, configApi.GetEmailCabinet(cabinetId, userConnecte));
        verify(emailService).getConfigEmailCabinet(userConnecte, cabinetId);
    }

    @Test
    void desactiverEmailCabinet_delegue() {
        CabinetEmailConfigResponse response = mock(CabinetEmailConfigResponse.class);
        when(emailService.desactiverEmailCabinet(userConnecte, cabinetId)).thenReturn(response);

        assertSame(response, configApi.DesactiverEmailCabinet(cabinetId, userConnecte));
        verify(emailService).desactiverEmailCabinet(userConnecte, cabinetId);
    }

    @Test
    void cabinetStaffApi_getInfos_delegue() {
        CabinetInfoResponse response = mock(CabinetInfoResponse.class);
        when(cabinetStaffService.getInfosCabinet(cabinetId, userConnecte)).thenReturn(response);

        assertSame(response, staffApi.getInfos(cabinetId, userConnecte));
        verify(cabinetStaffService).getInfosCabinet(cabinetId, userConnecte);
    }

    @Test
    void cabinetStaffApi_getUsers_delegue() {
        List<CabinetStaffUserResponse> response = List.of(mock(CabinetStaffUserResponse.class));
        when(cabinetStaffService.getPersonnel(cabinetId, userConnecte)).thenReturn(response);

        assertSame(response, staffApi.getUsers(cabinetId, userConnecte));
        verify(cabinetStaffService).getPersonnel(cabinetId, userConnecte);
    }

    @Test
    void cabinetStaffApi_getStats_delegue() {
        CabinetStaffStatsResponse response = mock(CabinetStaffStatsResponse.class);
        when(cabinetStaffService.getStatsPersonnel(cabinetId, userConnecte)).thenReturn(response);

        assertSame(response, staffApi.getStats(cabinetId, userConnecte));
        verify(cabinetStaffService).getStatsPersonnel(cabinetId, userConnecte);
    }
}
