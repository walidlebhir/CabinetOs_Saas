package com.OS.ClinicOs.dossierMedical;

import com.OS.ClinicOs.Security.CurrentMedecinProvider;
import com.OS.ClinicOs.dossierMedical.Dto.DossieMedicaleRequest;
import com.OS.ClinicOs.dossierMedical.Dto.DossieMedicaleResponse;
import com.OS.ClinicOs.dossierMedical.Dto.DossieMedicaleUpdateRequest;
import com.OS.ClinicOs.dossierMedical.apis.DossieMedicalController;
import com.OS.ClinicOs.dossierMedical.services.DossieMedicalService;
import com.OS.ClinicOs.medecin.Entity.Medecin;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.Entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class DossieMedicalControllerTest {

    @Mock private DossieMedicalService dossieMedicalService;
    @Mock private CurrentMedecinProvider currentMedecinProvider;

    private DossieMedicalController controller;
    private UserDetails userDetails;
    private User user;

    @BeforeEach
    void setUp() {
        controller = new DossieMedicalController(dossieMedicalService, currentMedecinProvider);
        userDetails = mock(UserDetails.class);
        when(userDetails.getUsername()).thenReturn("user@test.com");
        user = mock(User.class);
        when(dossieMedicalService.findUserByEmail("user@test.com")).thenReturn(user);
    }

    @Test
    void createNewDossieMedicale_delegueAuService() {
        DossieMedicaleRequest request = mock(DossieMedicaleRequest.class);
        ResponseEntity<String> response = ResponseEntity.ok("ok");
        when(dossieMedicalService.CreateNewMedicaldocs("user@test.com", request)).thenReturn(response);

        assertSame(response, controller.CreateNewDossieMedicale(request, userDetails));
        verify(dossieMedicalService).CreateNewMedicaldocs("user@test.com", request);
    }

    @Test
    void getDossiersParMedecin_delegueAuService() {
        Medecin medecin = mock(Medecin.class);
        when(currentMedecinProvider.getCurrentMedecin()).thenReturn(medecin);
        List<DossieMedicaleResponse> response = List.of(mock(DossieMedicaleResponse.class));
        when(dossieMedicalService.getDossiersParMedecin(medecin)).thenReturn(response);

        assertSame(response, controller.getDossiersParMedecin());
        verify(dossieMedicalService).getDossiersParMedecin(medecin);
    }

    @Test
    void getDossierParRendezvous_delegueAuService() {
        UUID rendezvousId = UUID.randomUUID();
        DossieMedicaleResponse response = mock(DossieMedicaleResponse.class);
        when(dossieMedicalService.getDossierParRendezvous(rendezvousId)).thenReturn(response);

        assertSame(response, controller.getDossierParRendezvous(rendezvousId));
        verify(dossieMedicalService).getDossierParRendezvous(rendezvousId);
    }

    @Test
    void getDossiersDuCabinet_delegueAuService() {
        UUID cabinetId = UUID.randomUUID();
        List<DossieMedicaleResponse> response = List.of(mock(DossieMedicaleResponse.class));
        when(dossieMedicalService.getDossiersDuCabinetParAdmin(user, cabinetId)).thenReturn(response);

        assertSame(response, controller.getDossiersDuCabinet(cabinetId, userDetails));
        verify(dossieMedicalService).getDossiersDuCabinetParAdmin(user, cabinetId);
    }

    @Test
    void getDossiersDeMonCabinet_delegueAuService() {
        List<DossieMedicaleResponse> response = List.of(mock(DossieMedicaleResponse.class));
        when(dossieMedicalService.getDossiersDuCabinetParSecretaire(user)).thenReturn(response);

        assertSame(response, controller.getDossiersDeMonCabinet(userDetails));
        verify(dossieMedicalService).getDossiersDuCabinetParSecretaire(user);
    }

    @Test
    void getDossiersParCabinet_delegueAuService() {
        UUID cabinetId = UUID.randomUUID();
        List<DossieMedicaleResponse> response = List.of(mock(DossieMedicaleResponse.class));
        when(dossieMedicalService.getDossiersParCabinet(cabinetId)).thenReturn(response);

        assertSame(response, controller.getDossiersParCabinet(cabinetId));
        verify(dossieMedicalService).getDossiersParCabinet(cabinetId);
    }

    @Test
    void modifierDossierMedical_delegueAuService() {
        UUID dossierId = UUID.randomUUID();
        DossieMedicaleUpdateRequest request = new DossieMedicaleUpdateRequest("diag", null, null, null);
        DossieMedicaleResponse response = mock(DossieMedicaleResponse.class);
        when(dossieMedicalService.modifierDossierMedical(user, dossierId, request)).thenReturn(response);

        assertSame(response, controller.modifierDossierMedical(dossierId, request, userDetails));
        verify(dossieMedicalService).modifierDossierMedical(user, dossierId, request);
    }

    @Test
    void getCurrentUser_utilisateurNull_lanceException() {
        UUID cabinetId = UUID.randomUUID();

        assertThrows(RessourceNotFoundException.class,
                () -> controller.getDossiersDuCabinet(cabinetId, null));
    }

    @Test
    void getCurrentUser_utilisateurIntrouvable_lanceException() {
        when(dossieMedicalService.findUserByEmail("user@test.com")).thenReturn(null);

        assertThrows(RessourceNotFoundException.class,
                () -> controller.getDossiersDuCabinet(UUID.randomUUID(), userDetails));
    }
}
