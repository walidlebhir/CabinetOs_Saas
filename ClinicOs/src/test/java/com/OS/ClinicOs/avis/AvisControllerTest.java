package com.OS.ClinicOs.avis;

import com.OS.ClinicOs.avis.Controller.AvisController;
import com.OS.ClinicOs.avis.Dto.AvisRequest;
import com.OS.ClinicOs.avis.Dto.AvisResponse;
import com.OS.ClinicOs.avis.Entity.Avis;
import com.OS.ClinicOs.avis.services.AvisService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AvisControllerTest {

    @Mock private AvisService avisService;

    private AvisController controller;

    @BeforeEach
    void setUp() {
        controller = new AvisController(avisService);
    }

    @Test
    void createNewAvis_delegueAuService() {
        AvisRequest request = new AvisRequest(UUID.randomUUID(), UUID.randomUUID(), "commentaire");
        AvisResponse response = mock(AvisResponse.class);
        when(avisService.CreateNewAvis(request)).thenReturn(response);

        assertSame(response, controller.CreateNewAvis(request));
        verify(avisService).CreateNewAvis(request);
    }

    @Test
    void deleteAvis_delegueAuService() {
        UUID avisId = UUID.randomUUID();
        AvisResponse response = mock(AvisResponse.class);
        when(avisService.deleteAvis(avisId)).thenReturn(response);

        assertSame(response, controller.deleteAvis(avisId));
        verify(avisService).deleteAvis(avisId);
    }

    @Test
    void getAllAvisByRendezvous_delegueAuService() {
        UUID rendezvousId = UUID.randomUUID();
        List<Avis> avis = List.of(mock(Avis.class));
        when(avisService.getAllavisByRendezVous(rendezvousId)).thenReturn(avis);

        assertSame(avis, controller.getAllAvisByRendezvous(rendezvousId));
        verify(avisService).getAllavisByRendezVous(rendezvousId);
    }
}
