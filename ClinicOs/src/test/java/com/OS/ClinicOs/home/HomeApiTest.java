package com.OS.ClinicOs.home;

import com.OS.ClinicOs.home.api.HomeApi;
import com.OS.ClinicOs.home.dto.CabinetDetailResponse;
import com.OS.ClinicOs.home.dto.CabinetHomeResponse;
import com.OS.ClinicOs.home.dto.MedecinProfilDetailResponse;
import com.OS.ClinicOs.home.services.HomeService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class HomeApiTest {

    @Mock private HomeService homeService;

    private HomeApi api;

    @BeforeEach
    void setUp() {
        api = new HomeApi(homeService);
    }

    @Test
    void getAllCabinets_retourne200EtLaListe() {
        List<CabinetHomeResponse> response = List.of(mock(CabinetHomeResponse.class));
        when(homeService.getAllCabinets()).thenReturn(response);

        ResponseEntity<List<CabinetHomeResponse>> result = api.getAllCabinets();

        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertSame(response, result.getBody());
        verify(homeService).getAllCabinets();
    }

    @Test
    void getCabinetWithMedecins_retourne200EtLeDetail() {
        UUID cabinetId = UUID.randomUUID();
        CabinetDetailResponse response = mock(CabinetDetailResponse.class);
        when(homeService.getCabinetWithMedecins(cabinetId)).thenReturn(response);

        ResponseEntity<CabinetDetailResponse> result = api.getCabinetWithMedecins(cabinetId);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertSame(response, result.getBody());
        verify(homeService).getCabinetWithMedecins(cabinetId);
    }

    @Test
    void getMedecinProfil_retourne200EtLeProfil() {
        UUID medecinId = UUID.randomUUID();
        MedecinProfilDetailResponse response = mock(MedecinProfilDetailResponse.class);
        when(homeService.getMedecinProfil(medecinId)).thenReturn(response);

        ResponseEntity<MedecinProfilDetailResponse> result = api.getMedecinProfil(medecinId);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertSame(response, result.getBody());
        verify(homeService).getMedecinProfil(medecinId);
    }
}
