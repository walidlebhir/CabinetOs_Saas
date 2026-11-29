package com.OS.ClinicOs.planning;

import com.OS.ClinicOs.Security.CurrentMedecinProvider;
import com.OS.ClinicOs.medecin.entity.Medecin;
import com.OS.ClinicOs.planning.api.DisponibiliteController;
import com.OS.ClinicOs.planning.api.IndisponibiliteController;
import com.OS.ClinicOs.planning.api.PlanningController;
import com.OS.ClinicOs.planning.dto.DisponibiliteRequest;
import com.OS.ClinicOs.planning.dto.DisponibiliteResponse;
import com.OS.ClinicOs.planning.dto.IndisponibiliteRequest;
import com.OS.ClinicOs.planning.dto.IndisponibiliteResponse;
import com.OS.ClinicOs.planning.dto.PlanningRequest;
import com.OS.ClinicOs.planning.dto.PlanningResponse;
import com.OS.ClinicOs.planning.dto.UpdateDisponibiliteRequest;
import com.OS.ClinicOs.planning.dto.UpdateIndisponibiliteRequest;
import com.OS.ClinicOs.planning.services.disponibiliteservice;
import com.OS.ClinicOs.planning.services.indisponibiliteservice;
import com.OS.ClinicOs.planning.services.planningservice;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.http.ResponseEntity;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class PlanningControllerTest {

    @Mock private disponibiliteservice dispoService;
    @Mock private indisponibiliteservice indispService;
    @Mock private planningservice planningService;
    @Mock private CurrentMedecinProvider currentMedecinProvider;

    private DisponibiliteController dispoController;
    private IndisponibiliteController indispController;
    private PlanningController planningController;
    private Medecin medecin;
    private UUID medecinId;

    @BeforeEach
    void setUp() {
        dispoController = new DisponibiliteController(dispoService, currentMedecinProvider);
        indispController = new IndisponibiliteController(indispService, currentMedecinProvider);
        planningController = new PlanningController(planningService, currentMedecinProvider);
        medecin = mock(Medecin.class);
        medecinId = UUID.randomUUID();
        when(currentMedecinProvider.getCurrentMedecin()).thenReturn(medecin);
    }

    @Test
    void getMyDisponibilites_delegueAuService() {
        List<DisponibiliteResponse> response = List.of(mock(DisponibiliteResponse.class));
        when(dispoService.getDisponibilitesDuMedecin(medecin)).thenReturn(response);

        assertSame(response, dispoController.GetMyDisponibilites());
        verify(dispoService).getDisponibilitesDuMedecin(medecin);
    }

    @Test
    void createMyDisponibilite_delegueAuService() {
        DisponibiliteRequest request = new DisponibiliteRequest(
                null, LocalTime.of(9, 0), LocalTime.of(17, 0), 30, null, null, true);
        DisponibiliteResponse response = mock(DisponibiliteResponse.class);
        when(dispoService.createDisponibilite(medecin, request)).thenReturn(response);

        assertSame(response, dispoController.CreateMyDisponibilite(request));
        verify(dispoService).createDisponibilite(medecin, request);
    }

    @Test
    void updateMyDisponibilite_delegueAuService() {
        UpdateDisponibiliteRequest request = new UpdateDisponibiliteRequest(
                1L, null, null, null, 30, null, null, null);
        ResponseEntity<String> response = ResponseEntity.ok("ok");
        when(dispoService.updateDisponibilite(medecin, request)).thenReturn(response);

        assertSame(response, dispoController.UpdateMyDisponibilite(request));
        verify(dispoService).updateDisponibilite(medecin, request);
    }

    @Test
    void deleteMyDisponibilite_delegueAuService() {
        ResponseEntity<String> response = ResponseEntity.ok("ok");
        when(dispoService.deleteDisponibilite(medecin, 1L)).thenReturn(response);

        assertSame(response, dispoController.DeleteMyDisponibilite(1L));
        verify(dispoService).deleteDisponibilite(medecin, 1L);
    }

    @Test
    void getDisponibiliteById_delegueAuService() {
        DisponibiliteResponse response = mock(DisponibiliteResponse.class);
        when(dispoService.getDisponibiliteById(1L)).thenReturn(response);

        assertSame(response, dispoController.GetDisponibiliteById(1L));
        verify(dispoService).getDisponibiliteById(1L);
    }

    @Test
    void getDisponibilitesByMedecin_delegueAuService() {
        List<DisponibiliteResponse> response = List.of();
        when(dispoService.getDisponibilitesByMedecin(medecinId)).thenReturn(response);

        assertSame(response, dispoController.GetDisponibilitesByMedecin(medecinId));
        verify(dispoService).getDisponibilitesByMedecin(medecinId);
    }

    @Test
    void getMyIndisponibilites_delegueAuService() {
        List<IndisponibiliteResponse> response = List.of(mock(IndisponibiliteResponse.class));
        when(indispService.getIndisponibilitesDuMedecin(medecin)).thenReturn(response);

        assertSame(response, indispController.GetMyIndisponibilites());
        verify(indispService).getIndisponibilitesDuMedecin(medecin);
    }

    @Test
    void createMyIndisponibilite_delegueAuService() {
        LocalDateTime debut = LocalDateTime.now().plusDays(7);
        IndisponibiliteRequest request = new IndisponibiliteRequest(debut, debut.plusDays(1), "Conge", null);
        IndisponibiliteResponse response = mock(IndisponibiliteResponse.class);
        when(indispService.createIndisponibilite(medecin, request)).thenReturn(response);

        assertSame(response, indispController.CreateMyIndisponibilite(request));
        verify(indispService).createIndisponibilite(medecin, request);
    }

    @Test
    void updateMyIndisponibilite_delegueAuService() {
        UpdateIndisponibiliteRequest request = new UpdateIndisponibiliteRequest(1L, null, null, null, null);
        ResponseEntity<String> response = ResponseEntity.ok("ok");
        when(indispService.updateIndisponibilite(medecin, request)).thenReturn(response);

        assertSame(response, indispController.UpdateMyIndisponibilite(request));
        verify(indispService).updateIndisponibilite(medecin, request);
    }

    @Test
    void deleteMyIndisponibilite_delegueAuService() {
        ResponseEntity<String> response = ResponseEntity.ok("ok");
        when(indispService.deleteIndisponibilite(medecin, 1L)).thenReturn(response);

        assertSame(response, indispController.DeleteMyIndisponibilite(1L));
        verify(indispService).deleteIndisponibilite(medecin, 1L);
    }

    @Test
    void getIndisponibiliteById_delegueAuService() {
        IndisponibiliteResponse response = mock(IndisponibiliteResponse.class);
        when(indispService.getIndisponibiliteById(1L)).thenReturn(response);

        assertSame(response, indispController.GetIndisponibiliteById(1L));
        verify(indispService).getIndisponibiliteById(1L);
    }

    @Test
    void getIndisponibilitesByMedecin_delegueAuService() {
        List<IndisponibiliteResponse> response = List.of();
        when(indispService.getIndisponibilitesByMedecin(medecinId)).thenReturn(response);

        assertSame(response, indispController.GetIndisponibilitesByMedecin(medecinId));
        verify(indispService).getIndisponibilitesByMedecin(medecinId);
    }

    @Test
    void createMyPlanning_delegueAuService() {
        PlanningRequest request = new PlanningRequest(List.of(), List.of());
        PlanningResponse response = mock(PlanningResponse.class);
        when(planningService.createPlanning(medecin, request)).thenReturn(response);

        assertSame(response, planningController.CreateMyPlanning(request));
        verify(planningService).createPlanning(medecin, request);
    }
}
