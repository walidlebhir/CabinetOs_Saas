package com.OS.ClinicOs.renezvous;

import com.OS.ClinicOs.Security.CurrentMedecinProvider;
import com.OS.ClinicOs.Security.CurrentPatientProvider;
import com.OS.ClinicOs.Security.CurrentSecretaireProvider;
import com.OS.ClinicOs.medecin.Entity.Medecin;
import com.OS.ClinicOs.patient.Entity.Patient;
import com.OS.ClinicOs.renezvous.api.RendezvousController;
import com.OS.ClinicOs.renezvous.dto.CreneauDisponibiliteResponse;
import com.OS.ClinicOs.renezvous.dto.RendezvousRequest;
import com.OS.ClinicOs.renezvous.dto.RendezvousResponse;
import com.OS.ClinicOs.renezvous.dto.RendezvousUpdateRequest;
import com.OS.ClinicOs.renezvous.services.RendezvousService;
import com.OS.ClinicOs.secretaire.Entity.Secretaire;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.Entity.User;
import com.OS.ClinicOs.user.Repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class RendezvousControllerTest {

    @Mock private RendezvousService rendezvousService;
    @Mock private CurrentSecretaireProvider currentSecretaireProvider;
    @Mock private CurrentPatientProvider currentPatientProvider;
    @Mock private CurrentMedecinProvider currentMedecinProvider;
    @Mock private UserRepository userRepository;

    private RendezvousController controller;
    private UserDetails userDetails;
    private User user;
    private Secretaire secretaire;
    private Patient patient;
    private Medecin medecin;
    private UUID rdvId;

    @BeforeEach
    void setUp() {
        controller = new RendezvousController(
                rendezvousService,
                currentSecretaireProvider,
                currentPatientProvider,
                currentMedecinProvider,
                userRepository
        );
        userDetails = mock(UserDetails.class);
        when(userDetails.getUsername()).thenReturn("user@test.com");
        user = mock(User.class);
        when(userRepository.findByEmailAndDeletedAtIsNull("user@test.com")).thenReturn(user);
        User compte = mock(User.class);
        secretaire = mock(Secretaire.class);
        when(secretaire.getUser()).thenReturn(compte);
        when(currentSecretaireProvider.getCurrentSecretaire()).thenReturn(secretaire);
        patient = mock(Patient.class);
        when(patient.getUser()).thenReturn(compte);
        when(currentPatientProvider.getCurrentPatient()).thenReturn(patient);
        medecin = mock(Medecin.class);
        when(currentMedecinProvider.getCurrentMedecin()).thenReturn(medecin);
        rdvId = UUID.randomUUID();
    }

    private RendezvousRequest request() {
        return new RendezvousRequest(UUID.randomUUID(), UUID.randomUUID(),
                LocalDate.now().plusDays(7), LocalTime.of(9, 0), LocalTime.of(9, 30), "Consultation");
    }

    @Test
    void createParSecretaire_delegueAuService() {
        RendezvousRequest request = request();
        RendezvousResponse response = mock(RendezvousResponse.class);
        when(rendezvousService.createRendezvousParSecretaire(secretaire.getUser(), request))
                .thenReturn(response);

        assertSame(response, controller.createParSecretaire(request));
        verify(rendezvousService).createRendezvousParSecretaire(secretaire.getUser(), request);
    }

    @Test
    void createParPatient_delegueAuService() {
        RendezvousRequest request = request();
        RendezvousResponse response = mock(RendezvousResponse.class);
        when(rendezvousService.createRendezvousParPatient(patient.getUser(), request))
                .thenReturn(response);

        assertSame(response, controller.createParPatient(request));
        verify(rendezvousService).createRendezvousParPatient(patient.getUser(), request);
    }

    @Test
    void getRdvDuCabinet_delegueAuService() {
        UUID cabinetId = UUID.randomUUID();
        List<RendezvousResponse> response = List.of(mock(RendezvousResponse.class));
        when(rendezvousService.getRdvDuCabinetParAdmin(user, cabinetId)).thenReturn(response);

        assertSame(response, controller.getRdvDuCabinet(cabinetId, userDetails));
        verify(rendezvousService).getRdvDuCabinetParAdmin(user, cabinetId);
    }

    @Test
    void getRdvDeMonCabinet_delegueAuService() {
        List<RendezvousResponse> response = List.of();
        when(rendezvousService.getRdvDuCabinetParSecretaire(user)).thenReturn(response);

        assertSame(response, controller.getRdvDeMonCabinet(userDetails));
        verify(rendezvousService).getRdvDuCabinetParSecretaire(user);
    }

    @Test
    void getMesRdv_delegueAuService() {
        List<RendezvousResponse> response = List.of();
        when(rendezvousService.getRdvDeMonCabinetParMedecin(medecin)).thenReturn(response);

        assertSame(response, controller.getMesRdv());
        verify(rendezvousService).getRdvDeMonCabinetParMedecin(medecin);
    }

    @Test
    void getMesRdvPatient_delegueAuService() {
        List<RendezvousResponse> response = List.of();
        when(rendezvousService.getRdvParPatient(patient)).thenReturn(response);

        assertSame(response, controller.getMesRdvPatient(userDetails));
        verify(rendezvousService).getRdvParPatient(patient);
    }

    @Test
    void confirmer_delegueAuService() {
        RendezvousResponse response = mock(RendezvousResponse.class);
        when(rendezvousService.confirmerRendezVous(user, rdvId)).thenReturn(response);

        assertSame(response, controller.confirmer(rdvId, userDetails));
        verify(rendezvousService).confirmerRendezVous(user, rdvId);
    }

    @Test
    void annuler_delegueAuService() {
        RendezvousResponse response = mock(RendezvousResponse.class);
        when(rendezvousService.annulerRendezVous(user, rdvId)).thenReturn(response);

        assertSame(response, controller.annuler(rdvId, userDetails));
        verify(rendezvousService).annulerRendezVous(user, rdvId);
    }

    @Test
    void terminer_delegueAuService() {
        RendezvousResponse response = mock(RendezvousResponse.class);
        when(rendezvousService.terminerRendezVous(user, rdvId)).thenReturn(response);

        assertSame(response, controller.terminer(rdvId, userDetails));
        verify(rendezvousService).terminerRendezVous(user, rdvId);
    }

    @Test
    void absent_delegueAuService() {
        RendezvousResponse response = mock(RendezvousResponse.class);
        when(rendezvousService.marquerAbsent(user, rdvId)).thenReturn(response);

        assertSame(response, controller.absent(rdvId, userDetails));
        verify(rendezvousService).marquerAbsent(user, rdvId);
    }

    @Test
    void remettreEnAttente_delegueAuService() {
        RendezvousResponse response = mock(RendezvousResponse.class);
        when(rendezvousService.remettreEnAttente(user, rdvId)).thenReturn(response);

        assertSame(response, controller.remettreEnAttente(rdvId, userDetails));
        verify(rendezvousService).remettreEnAttente(user, rdvId);
    }

    @Test
    void annulerParPatient_delegueAuService() {
        RendezvousResponse response = mock(RendezvousResponse.class);
        when(rendezvousService.annulerRdvParPatient(patient.getUser(), rdvId)).thenReturn(response);

        assertSame(response, controller.annulerParPatient(rdvId));
        verify(rendezvousService).annulerRdvParPatient(patient.getUser(), rdvId);
    }

    @Test
    void modifierParPatient_delegueAuService() {
        RendezvousUpdateRequest request = new RendezvousUpdateRequest(
                LocalDate.now().plusDays(10), LocalTime.of(10, 0), LocalTime.of(10, 30), "Report");
        RendezvousResponse response = mock(RendezvousResponse.class);
        when(rendezvousService.modifierRdvParPatient(patient.getUser(), rdvId, request))
                .thenReturn(response);

        assertSame(response, controller.modifierParPatient(rdvId, request));
        verify(rendezvousService).modifierRdvParPatient(patient.getUser(), rdvId, request);
    }

    @Test
    void getCreneaux_delegueAuService() {
        UUID medecinId = UUID.randomUUID();
        LocalDate date = LocalDate.now().plusDays(7);
        List<CreneauDisponibiliteResponse> response = List.of(mock(CreneauDisponibiliteResponse.class));
        when(rendezvousService.getCreneauxDuMedecin(medecinId, date)).thenReturn(response);

        assertSame(response, controller.getCreneaux(medecinId, date));
        verify(rendezvousService).getCreneauxDuMedecin(medecinId, date);
    }

    @Test
    void estLibre_delegueAuService() {
        UUID medecinId = UUID.randomUUID();
        LocalDate date = LocalDate.now().plusDays(7);
        when(rendezvousService.estCreneauLibre(medecinId, date,
                LocalTime.of(9, 0), LocalTime.of(9, 30))).thenReturn(true);

        assertTrue(controller.estLibre(medecinId, date, LocalTime.of(9, 0), LocalTime.of(9, 30)));
        verify(rendezvousService).estCreneauLibre(medecinId, date,
                LocalTime.of(9, 0), LocalTime.of(9, 30));
    }

    @Test
    void getCurrentUser_utilisateurNull_lanceException() {
        assertThrows(RessourceNotFoundException.class, () -> controller.confirmer(rdvId, null));
    }

    @Test
    void getCurrentUser_compteIntrouvable_lanceException() {
        when(userRepository.findByEmailAndDeletedAtIsNull("user@test.com")).thenReturn(null);

        assertThrows(RessourceNotFoundException.class,
                () -> controller.confirmer(rdvId, userDetails));
    }
}
