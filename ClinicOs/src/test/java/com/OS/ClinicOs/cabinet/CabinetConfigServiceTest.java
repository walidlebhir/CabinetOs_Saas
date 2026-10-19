package com.OS.ClinicOs.cabinet;

import com.OS.ClinicOs.cabinet.Dto.CabinetRequestDto;
import com.OS.ClinicOs.cabinet.Dto.CabinetResponse;
import com.OS.ClinicOs.cabinet.Entity.Cabinet;
import com.OS.ClinicOs.cabinet.Entity.Enum.Status;
import com.OS.ClinicOs.cabinet.Repository.CabinetRepository;
import com.OS.ClinicOs.cabinet.Services.CabinetConfigService;
import com.OS.ClinicOs.medecin.Repository.MedecinRepository;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.Entity.User;
import com.OS.ClinicOs.user.Repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class CabinetConfigServiceTest {

    @Mock private CabinetRepository cabinetRepository;
    @Mock private MedecinRepository medecinRepository;
    @Mock private UserRepository userRepository;

    private CabinetConfigService service;
    private UserDetails userConnecte;
    private User user;
    private UUID cabinetId;

    @BeforeEach
    void setUp() {
        service = new CabinetConfigService(cabinetRepository, medecinRepository, userRepository);
        userConnecte = mock(UserDetails.class);
        when(userConnecte.getUsername()).thenReturn("admin@test.com");
        user = mock(User.class);
        when(user.getEmail()).thenReturn("admin@test.com");
        when(userRepository.findByEmailAndDeletedAtIsNull("admin@test.com")).thenReturn(user);
        cabinetId = UUID.randomUUID();
    }

    private CabinetRequestDto request() {
        return new CabinetRequestDto("Cabinet Test", "Cardiologie", "Rabat", Status.ACTIF,
                "Centre ville", 34.0, -6.8);
    }

    @Test
    void createNewCabinet_sauvegardeEtRetourne201() {
        when(user.getMedecin()).thenReturn(null);

        ResponseEntity<String> result = service.CreateNewCabinet(request(), userConnecte);

        assertEquals(HttpStatus.CREATED, result.getStatusCode());
        assertEquals("cabinet cree avec succes ", result.getBody());
        ArgumentCaptor<Cabinet> captor = ArgumentCaptor.forClass(Cabinet.class);
        verify(cabinetRepository).save(captor.capture());
        assertEquals("Cabinet Test", captor.getValue().getNom());
        assertEquals("admin@test.com", captor.getValue().getAdmin().getEmail());
    }

    @Test
    void createNewCabinet_utilisateurInexistant_lanceException() {
        when(userRepository.findByEmailAndDeletedAtIsNull("admin@test.com")).thenReturn(null);

        assertThrows(RessourceNotFoundException.class,
                () -> service.CreateNewCabinet(request(), userConnecte));
    }

    @Test
    void getMesCabinets_retourneLesCabinetsAdministres() {
        Cabinet cabinet = mock(Cabinet.class);
        when(cabinet.getId()).thenReturn(cabinetId);
        when(cabinet.getNom()).thenReturn("Cabinet Test");
        when(user.getMedecin()).thenReturn(null);
        when(cabinetRepository.findByAdmin_Email("admin@test.com")).thenReturn(List.of(cabinet));

        List<CabinetResponse> result = service.getMesCabinets(userConnecte);

        assertEquals(1, result.size());
        assertEquals("Cabinet Test", result.get(0).nom());
    }

    @Test
    void getCabinet_retourneLeCabinetDuProprietaire() {
        Cabinet cabinet = mock(Cabinet.class);
        when(cabinet.getId()).thenReturn(cabinetId);
        when(cabinet.getNom()).thenReturn("Cabinet Test");
        User admin = mock(User.class);
        when(admin.getEmail()).thenReturn("admin@test.com");
        when(cabinet.getAdmin()).thenReturn(admin);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));

        CabinetResponse result = service.getCabinet(cabinetId, userConnecte);

        assertNotNull(result);
        assertEquals(cabinetId, result.id());
    }

    @Test
    void getCabinet_nonProprietaire_lanceException() {
        Cabinet cabinet = mock(Cabinet.class);
        User admin = mock(User.class);
        when(admin.getEmail()).thenReturn("autre@test.com");
        when(cabinet.getAdmin()).thenReturn(admin);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));

        assertThrows(RessourceNotFoundException.class,
                () -> service.getCabinet(cabinetId, userConnecte));
    }

    @Test
    void updateCabinet_metAJourEtSauvegarde() {
        Cabinet cabinet = mock(Cabinet.class);
        User admin = mock(User.class);
        when(admin.getEmail()).thenReturn("admin@test.com");
        when(cabinet.getAdmin()).thenReturn(admin);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));

        ResponseEntity<String> result = service.UpdateCabinet(cabinetId, request(), userConnecte);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(cabinet).setNom("Cabinet Test");
        verify(cabinet).setVille("Rabat");
        verify(cabinetRepository).save(cabinet);
    }

    @Test
    void activerCabinet_changeLeStatus() {
        Cabinet cabinet = mock(Cabinet.class);
        User admin = mock(User.class);
        when(admin.getEmail()).thenReturn("admin@test.com");
        when(cabinet.getAdmin()).thenReturn(admin);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));

        ResponseEntity<String> result = service.ActiverCabinet(cabinetId, userConnecte);

        assertEquals("cabinet active avec succes ", result.getBody());
        verify(cabinet).setStatus(Status.ACTIF);
        verify(cabinetRepository).save(cabinet);
    }

    @Test
    void desactiverCabinet_changeLeStatus() {
        Cabinet cabinet = mock(Cabinet.class);
        User admin = mock(User.class);
        when(admin.getEmail()).thenReturn("admin@test.com");
        when(cabinet.getAdmin()).thenReturn(admin);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));

        ResponseEntity<String> result = service.DesactiverCabinet(cabinetId, userConnecte);

        assertEquals("cabinet desactive avec succes ", result.getBody());
        verify(cabinet).setStatus(Status.INACTIF);
        verify(cabinetRepository).save(cabinet);
    }

    @Test
    void createNewCabinet_rattacheLeMedecinSiAbsentDeCabinet() {
        com.OS.ClinicOs.medecin.Entity.Medecin medecin = mock(com.OS.ClinicOs.medecin.Entity.Medecin.class);
        UUID medecinId = UUID.randomUUID();
        when(medecin.getId()).thenReturn(medecinId);
        when(medecin.getCabinet()).thenReturn(null);
        when(user.getMedecin()).thenReturn(medecin);
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));

        service.CreateNewCabinet(request(), userConnecte);

        verify(medecin).setCabinet(any(Cabinet.class));
    }
}
