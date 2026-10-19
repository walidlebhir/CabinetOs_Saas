package com.OS.ClinicOs.home;

import com.OS.ClinicOs.cabinet.Entity.Cabinet;
import com.OS.ClinicOs.cabinet.Repository.CabinetRepository;
import com.OS.ClinicOs.home.dto.CabinetDetailResponse;
import com.OS.ClinicOs.home.dto.CabinetHomeResponse;
import com.OS.ClinicOs.home.dto.MedecinProfilDetailResponse;
import com.OS.ClinicOs.home.services.HomeService;
import com.OS.ClinicOs.medecin.Entity.Medecin;
import com.OS.ClinicOs.medecin.Repository.MedecinRepository;
import com.OS.ClinicOs.planning.Entity.Disponibilite_Medcin;
import com.OS.ClinicOs.planning.Repository.DisponibiliteRepository;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class HomeServiceTest {

    @Mock private CabinetRepository cabinetRepository;
    @Mock private MedecinRepository medecinRepository;
    @Mock private DisponibiliteRepository disponibiliteRepository;

    private HomeService service;
    private UUID cabinetId;
    private UUID medecinId;

    @BeforeEach
    void setUp() {
        service = new HomeService(cabinetRepository, medecinRepository, disponibiliteRepository);
        cabinetId = UUID.randomUUID();
        medecinId = UUID.randomUUID();
    }

    @Test
    void getAllCabinets_retourneLesCabinetsAvecLeurNombreDeMedecins() {
        Cabinet cabinet = mock(Cabinet.class);
        when(cabinet.getNom()).thenReturn("Cabinet Test");
        when(cabinet.getMedecins()).thenReturn(List.of(mock(Medecin.class), mock(Medecin.class)));
        when(cabinetRepository.findAll()).thenReturn(List.of(cabinet));

        List<CabinetHomeResponse> result = service.getAllCabinets();

        assertEquals(1, result.size());
        assertEquals("Cabinet Test", result.get(0).nom());
        assertEquals(2, result.get(0).nombreMedecins());
    }

    @Test
    void getCabinetWithMedecins_retourneLeDetail() {
        Cabinet cabinet = mock(Cabinet.class);
        when(cabinet.getMedecins()).thenReturn(List.of(mock(Medecin.class)));
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));

        CabinetDetailResponse result = service.getCabinetWithMedecins(cabinetId);

        assertNotNull(result);
        assertEquals(1, result.medecins().size());
    }

    @Test
    void getCabinetWithMedecins_cabinetInexistant_lanceException() {
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> service.getCabinetWithMedecins(cabinetId));
    }

    @Test
    void getMedecinProfil_retourneLeProfilEtSesDisponibilites() {
        Medecin medecin = mock(Medecin.class);
        when(medecin.getId()).thenReturn(medecinId);
        when(medecin.getNom()).thenReturn("Dupont");
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));
        when(disponibiliteRepository.findByMedecin_Id(medecinId))
                .thenReturn(List.of(mock(Disponibilite_Medcin.class)));

        MedecinProfilDetailResponse result = service.getMedecinProfil(medecinId);

        assertEquals("Dupont", result.nom());
        assertEquals(1, result.disponibilites().size());
    }

    @Test
    void getMedecinProfil_medecinInexistant_lanceException() {
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> service.getMedecinProfil(medecinId));
    }
}
