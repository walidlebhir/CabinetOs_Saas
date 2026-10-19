package com.OS.ClinicOs.dossierMedical;

import com.OS.ClinicOs.cabinet.Entity.Cabinet;
import com.OS.ClinicOs.cabinet.Repository.CabinetRepository;
import com.OS.ClinicOs.dossierMedical.Dto.DossieMedicaleRequest;
import com.OS.ClinicOs.dossierMedical.Dto.DossieMedicaleResponse;
import com.OS.ClinicOs.dossierMedical.Dto.DossieMedicaleUpdateRequest;
import com.OS.ClinicOs.dossierMedical.Entity.Dossier_medical;
import com.OS.ClinicOs.dossierMedical.Repository.DossiermedicalRepository;
import com.OS.ClinicOs.dossierMedical.services.DossieMedicalService;
import com.OS.ClinicOs.medecin.Entity.Medecin;
import com.OS.ClinicOs.medecin.Repository.MedecinRepository;
import com.OS.ClinicOs.notification.services.NotificationService;
import com.OS.ClinicOs.patient.Entity.Patient;
import com.OS.ClinicOs.renezvous.Entity.Rendezvous;
import com.OS.ClinicOs.renezvous.Repository.RendezvousRepository;
import com.OS.ClinicOs.secretaire.Entity.Secretaire;
import com.OS.ClinicOs.secretaire.Repository.SecretaireRepository;
import com.OS.ClinicOs.shared.email.EmailService;
import com.OS.ClinicOs.shared.exception.exception_per.PersonnelleException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.Entity.User;
import com.OS.ClinicOs.user.Entity.Enum.Role;
import com.OS.ClinicOs.user.Repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springdoc.core.service.GenericResponseService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class DossieMedicalServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private DossiermedicalRepository dossiermedicalRepository;
    @Mock private MedecinRepository medecinRepository;
    @Mock private RendezvousRepository rendezvousRepository;
    @Mock private CabinetRepository cabinetRepository;
    @Mock private SecretaireRepository secretaireRepository;
    @Mock private GenericResponseService responseBuilder;
    @Mock private EmailService emailService;
    @Mock private NotificationService notificationService;

    private DossieMedicalService service;

    @BeforeEach
    void setUp() {
        service = new DossieMedicalService(
                userRepository,
                dossiermedicalRepository,
                medecinRepository,
                rendezvousRepository,
                cabinetRepository,
                secretaireRepository,
                responseBuilder,
                emailService,
                notificationService
        );
    }

    @Test
    void createNewMedicaldocs_sauvegardeEtRetourne201() {
        User medecinUser = mock(User.class);
        Medecin medecin = mock(Medecin.class);
        Cabinet cabinet = mock(Cabinet.class);
        when(medecin.getCabinet()).thenReturn(cabinet);
        when(medecinUser.getMedecin()).thenReturn(medecin);
        when(userRepository.findByEmail("medecin@test.com")).thenReturn(medecinUser);

        User patientUser = mock(User.class);
        Patient patient = mock(Patient.class);
        when(patientUser.getPatient()).thenReturn(patient);
        when(patientUser.getName()).thenReturn("Patient");
        when(userRepository.findByEmail("patient@test.com")).thenReturn(patientUser);

        UUID rendezvousId = UUID.randomUUID();
        when(rendezvousRepository.findById(rendezvousId)).thenReturn(Optional.of(mock(Rendezvous.class)));

        DossieMedicaleRequest request = new DossieMedicaleRequest(
                "patient@test.com", "Diagnostic", "Observation", "Traitement",
                rendezvousId, LocalDateTime.now()
        );

        ResponseEntity<String> result = service.CreateNewMedicaldocs("medecin@test.com", request);

        assertEquals(HttpStatus.CREATED, result.getStatusCode());
        assertEquals("dossie created with succes ", result.getBody());
        verify(dossiermedicalRepository).save(any(Dossier_medical.class));
    }

    @Test
    void createNewMedicaldocs_medecinInexistant_lanceException() {
        when(userRepository.findByEmail("medecin@test.com")).thenReturn(null);

        assertThrows(UsernameNotFoundException.class,
                () -> service.CreateNewMedicaldocs("medecin@test.com", mock(DossieMedicaleRequest.class)));
    }

    @Test
    void createNewMedicaldocs_patientInexistant_lanceException() {
        User medecinUser = mock(User.class);
        when(medecinUser.getMedecin()).thenReturn(mock(Medecin.class));
        when(userRepository.findByEmail("medecin@test.com")).thenReturn(medecinUser);
        when(userRepository.findByEmail("patient@test.com")).thenReturn(null);

        DossieMedicaleRequest request = new DossieMedicaleRequest(
                "patient@test.com", "Diagnostic", "Observation", "Traitement",
                UUID.randomUUID(), LocalDateTime.now()
        );

        assertThrows(UsernameNotFoundException.class,
                () -> service.CreateNewMedicaldocs("medecin@test.com", request));
    }

    @Test
    void getDossiersParMedecin_retourneLesDossiers() {
        Medecin medecin = mock(Medecin.class);
        when(dossiermedicalRepository.findAllByMedecin(medecin))
                .thenReturn(List.of(mock(Dossier_medical.class)));

        assertEquals(1, service.getDossiersParMedecin(medecin).size());
    }

    @Test
    void getDossierParRendezvous_retourneLeDossier() {
        UUID rendezvousId = UUID.randomUUID();
        Dossier_medical dossier = mock(Dossier_medical.class);
        when(dossier.getId()).thenReturn(UUID.randomUUID());
        when(dossiermedicalRepository.findByRendezvous_Id(rendezvousId)).thenReturn(Optional.of(dossier));

        assertNotNull(service.getDossierParRendezvous(rendezvousId));
    }

    @Test
    void getDossierParRendezvous_inexistant_lanceException() {
        UUID rendezvousId = UUID.randomUUID();
        when(dossiermedicalRepository.findByRendezvous_Id(rendezvousId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> service.getDossierParRendezvous(rendezvousId));
    }

    @Test
    void getDossiersDuCabinetParAdmin_verifieLeProprietaire() {
        UUID adminId = UUID.randomUUID();
        UUID cabinetId = UUID.randomUUID();
        User admin = mock(User.class);
        when(admin.getId()).thenReturn(adminId);
        Cabinet cabinet = mock(Cabinet.class);
        when(cabinet.getId()).thenReturn(cabinetId);
        User cabinetAdmin = mock(User.class);
        when(cabinetAdmin.getId()).thenReturn(adminId);
        when(cabinet.getAdmin()).thenReturn(cabinetAdmin);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));
        when(dossiermedicalRepository.findAllByMedecin_Cabinet_Id(cabinetId)).thenReturn(List.of());

        assertTrue(service.getDossiersDuCabinetParAdmin(admin, cabinetId).isEmpty());
    }

    @Test
    void getDossiersDuCabinetParAdmin_nonProprietaire_lanceException() {
        UUID cabinetId = UUID.randomUUID();
        User admin = mock(User.class);
        when(admin.getId()).thenReturn(UUID.randomUUID());
        Cabinet cabinet = mock(Cabinet.class);
        User cabinetAdmin = mock(User.class);
        when(cabinetAdmin.getId()).thenReturn(UUID.randomUUID());
        when(cabinet.getAdmin()).thenReturn(cabinetAdmin);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));

        assertThrows(PersonnelleException.class,
                () -> service.getDossiersDuCabinetParAdmin(admin, cabinetId));
    }

    @Test
    void getDossiersDuCabinetParSecretaire_retourneLesDossiers() {
        User secretaireUser = mock(User.class);
        when(secretaireUser.getEmail()).thenReturn("secretaire@test.com");
        UUID cabinetId = UUID.randomUUID();
        Cabinet cabinet = mock(Cabinet.class);
        when(cabinet.getId()).thenReturn(cabinetId);
        Secretaire secretaire = mock(Secretaire.class);
        when(secretaire.getCabinet()).thenReturn(cabinet);
        when(secretaireRepository.findByUser_Email("secretaire@test.com")).thenReturn(Optional.of(secretaire));
        when(dossiermedicalRepository.findAllByMedecin_Cabinet_Id(cabinetId)).thenReturn(List.of());

        assertTrue(service.getDossiersDuCabinetParSecretaire(secretaireUser).isEmpty());
    }

    @Test
    void modifierDossierMedical_adminProprietaire_metAJour() {
        UUID dossierId = UUID.randomUUID();
        UUID adminId = UUID.randomUUID();
        UUID cabinetId = UUID.randomUUID();

        User acteur = mock(User.class);
        when(acteur.getRole()).thenReturn(Role.ADMIN);
        when(acteur.getId()).thenReturn(adminId);

        Cabinet cabinet = mock(Cabinet.class);
        when(cabinet.getId()).thenReturn(cabinetId);
        User admin = mock(User.class);
        when(admin.getId()).thenReturn(adminId);
        when(cabinet.getAdmin()).thenReturn(admin);

        Cabinet cabinetMedecin = mock(Cabinet.class);
        when(cabinetMedecin.getId()).thenReturn(cabinetId);
        Medecin medecin = mock(Medecin.class);
        when(medecin.getCabinet()).thenReturn(cabinetMedecin);

        Dossier_medical dossier = mock(Dossier_medical.class);
        when(dossier.getMedecin()).thenReturn(medecin);
        when(dossiermedicalRepository.findById(dossierId)).thenReturn(Optional.of(dossier));
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));
        when(dossiermedicalRepository.save(dossier)).thenReturn(dossier);

        DossieMedicaleUpdateRequest request = new DossieMedicaleUpdateRequest(
                "Nouveau diagnostic", null, null, null);

        assertNotNull(service.modifierDossierMedical(acteur, dossierId, request));
        verify(dossier).setDiagnostic("Nouveau diagnostic");
    }

    @Test
    void modifierDossierMedical_medecinNonProprietaire_lanceException() {
        UUID dossierId = UUID.randomUUID();
        User acteur = mock(User.class);
        when(acteur.getRole()).thenReturn(Role.MEDECIN);
        Medecin medecinActeur = mock(Medecin.class);
        when(medecinActeur.getId()).thenReturn(UUID.randomUUID());
        when(acteur.getMedecin()).thenReturn(medecinActeur);

        Medecin medecinDossier = mock(Medecin.class);
        when(medecinDossier.getId()).thenReturn(UUID.randomUUID());
        Dossier_medical dossier = mock(Dossier_medical.class);
        when(dossier.getMedecin()).thenReturn(medecinDossier);
        when(dossiermedicalRepository.findById(dossierId)).thenReturn(Optional.of(dossier));

        assertThrows(PersonnelleException.class,
                () -> service.modifierDossierMedical(acteur, dossierId,
                        new DossieMedicaleUpdateRequest("diag", null, null, null)));
    }

    @Test
    void findUserByEmail_delegueAuRepository() {
        User user = mock(User.class);
        when(userRepository.findByEmailAndDeletedAtIsNull("user@test.com")).thenReturn(user);

        assertEquals(user, service.findUserByEmail("user@test.com"));
    }

    @Test
    void getDossiersParCabinet_retourneLesDossiers() {
        UUID cabinetId = UUID.randomUUID();
        when(dossiermedicalRepository.findAllByMedecin_Cabinet_Id(cabinetId)).thenReturn(List.of());

        assertTrue(service.getDossiersParCabinet(cabinetId).isEmpty());
    }

    @Test
    void modifierDossierMedical_dossierInexistant_lanceException() {
        UUID dossierId = UUID.randomUUID();
        when(dossiermedicalRepository.findById(dossierId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> service.modifierDossierMedical(mock(User.class), dossierId,
                        new DossieMedicaleUpdateRequest("diag", null, null, null)));
    }
}
