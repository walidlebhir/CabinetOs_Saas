package com.OS.ClinicOs.renezvous;

import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.cabinet.repository.CabinetRepository;
import com.OS.ClinicOs.medecin.entity.Medecin;
import com.OS.ClinicOs.medecin.repository.MedecinRepository;
import com.OS.ClinicOs.notification.services.NotificationService;
import com.OS.ClinicOs.patient.entity.Patient;
import com.OS.ClinicOs.patient.repository.PatientRepository;
import com.OS.ClinicOs.planning.entity.Disponibilite_Medcin;
import com.OS.ClinicOs.planning.repository.DisponibiliteRepository;
import com.OS.ClinicOs.planning.repository.Indesponibilitrepository;
import com.OS.ClinicOs.renezvous.entity.Enum.Status_RendezVous;
import com.OS.ClinicOs.renezvous.entity.Rendezvous;
import com.OS.ClinicOs.renezvous.repository.RendezvousRepository;
import com.OS.ClinicOs.renezvous.dto.CreneauDisponibiliteResponse;
import com.OS.ClinicOs.renezvous.dto.RendezvousRequest;
import com.OS.ClinicOs.renezvous.dto.RendezvousResponse;
import com.OS.ClinicOs.renezvous.dto.RendezvousUpdateRequest;
import com.OS.ClinicOs.renezvous.services.RendezvousService;
import com.OS.ClinicOs.secretaire.entity.Secretaire;
import com.OS.ClinicOs.secretaire.repository.SecretaireRepository;
import com.OS.ClinicOs.shared.exception.exception_per.PersonnelleException;
import com.OS.ClinicOs.shared.exception.exception_per.RendezvousDansLePasseException;
import com.OS.ClinicOs.shared.exception.exception_per.RendezvousDejaReserveException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.entity.Enum.Role;
import com.OS.ClinicOs.user.entity.User;
import com.OS.ClinicOs.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class RendezvousServiceTest {

    @Mock private RendezvousRepository rendezvousRepository;
    @Mock private MedecinRepository medecinRepository;
    @Mock private UserRepository userRepository;
    @Mock private PatientRepository patientRepository;
    @Mock private DisponibiliteRepository disponibiliteRepository;
    @Mock private Indesponibilitrepository indisponibiliteRepository;
    @Mock private CabinetRepository cabinetRepository;
    @Mock private SecretaireRepository secretaireRepository;
    @Mock private NotificationService notificationService;

    private RendezvousService service;
    private UUID cabinetId;
    private UUID patientId;
    private UUID medecinId;
    private UUID patientUserId;

    @BeforeEach
    void setUp() {
        service = new RendezvousService(
                rendezvousRepository,
                medecinRepository,
                userRepository,
                patientRepository,
                disponibiliteRepository,
                indisponibiliteRepository,
                cabinetRepository,
                secretaireRepository,
                notificationService
        );
        cabinetId = UUID.randomUUID();
        patientId = UUID.randomUUID();
        medecinId = UUID.randomUUID();
        patientUserId = UUID.randomUUID();
    }

    private User user(String email, UUID id, Role role) {
        User user = mock(User.class);
        when(user.getEmail()).thenReturn(email);
        when(user.getId()).thenReturn(id);
        when(user.getRole()).thenReturn(role);
        return user;
    }

    private Patient patient(User user) {
        Patient patient = mock(Patient.class);
        when(patient.getId()).thenReturn(patientId);
        when(patient.getUser()).thenReturn(user);
        return patient;
    }

    private Cabinet cabinet(UUID adminId) {
        Cabinet cabinet = mock(Cabinet.class);
        when(cabinet.getId()).thenReturn(cabinetId);
        User admin = mock(User.class);
        when(admin.getId()).thenReturn(adminId);
        when(cabinet.getAdmin()).thenReturn(admin);
        return cabinet;
    }

    private Medecin medecin(User user, Cabinet cabinet) {
        Medecin medecin = mock(Medecin.class);
        when(medecin.getId()).thenReturn(medecinId);
        when(medecin.getNom()).thenReturn("Dr Benali");
        when(medecin.getUser()).thenReturn(user);
        when(medecin.getCabinet()).thenReturn(cabinet);
        return medecin;
    }

    private RendezvousRequest request(LocalDate date, LocalTime debut, LocalTime fin) {
        return new RendezvousRequest(patientId, medecinId, date, debut, fin, "Consultation");
    }

    private void stubCreneauLibre() {
        Disponibilite_Medcin plage = mock(Disponibilite_Medcin.class);
        when(plage.getActif()).thenReturn(true);
        when(plage.getHeur_debut()).thenReturn(LocalTime.of(8, 0));
        when(plage.getHeur_fin()).thenReturn(LocalTime.of(18, 0));
        when(disponibiliteRepository.findByMedecin_IdAndJoursemaine(eq(medecinId), any()))
                .thenReturn(List.of(plage));
        when(indisponibiliteRepository.findByMedecin_Id(medecinId)).thenReturn(List.of());
        when(rendezvousRepository.findAllByDateRendezvous(any())).thenReturn(List.of());
    }

    private Rendezvous rendezvous(Patient patient, Medecin medecin, Status_RendezVous status) {
        return Rendezvous.builder()
                .id(UUID.randomUUID())
                .patient(patient)
                .medecin(medecin)
                .dateRendezvous(LocalDate.now().plusDays(7))
                .heureDebut(LocalTime.of(9, 0))
                .heureFin(LocalTime.of(9, 30))
                .status(status)
                .motif("Consultation")
                .build();
    }

    @Test
    void createRendezvousParSecretaire_creeLeRdvEtNotifie() {
        User secretaireUser = user("sec@test.com", UUID.randomUUID(), Role.SECRETAIRE);
        Cabinet cabinet = cabinet(UUID.randomUUID());
        Secretaire secretaire = mock(Secretaire.class);
        when(secretaire.getCabinet()).thenReturn(cabinet);
        when(secretaireRepository.findByUser_Email("sec@test.com")).thenReturn(Optional.of(secretaire));
        User patientAccount = user("patient@test.com", patientUserId, Role.PATIENT);
        when(patientAccount.getName()).thenReturn("Ali Patient");
        Patient patient = patient(patientAccount);
        Medecin medecin = medecin(user("medecin@test.com", UUID.randomUUID(), Role.MEDECIN), cabinet);
        when(patientRepository.findById(patientId)).thenReturn(Optional.of(patient));
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));
        stubCreneauLibre();
        when(rendezvousRepository.save(any(Rendezvous.class))).thenAnswer(inv -> inv.getArgument(0));

        RendezvousResponse result = service.createRendezvousParSecretaire(
                secretaireUser, request(LocalDate.now().plusDays(7),
                        LocalTime.of(9, 0), LocalTime.of(9, 30)));

        assertEquals(Status_RendezVous.EN_ATTENTE, result.status());
        assertEquals("Ali Patient", result.nomPatient());
        verify(notificationService, org.mockito.Mockito.times(2))
                .createForRecipient(any(), any(), any(), anyString(), anyString());
    }

    @Test
    void createRendezvousParSecretaire_medecinAutreCabinet_lanceException() {
        User secretaireUser = user("sec@test.com", UUID.randomUUID(), Role.SECRETAIRE);
        Cabinet cabinet = cabinet(UUID.randomUUID());
        Secretaire secretaire = mock(Secretaire.class);
        when(secretaire.getCabinet()).thenReturn(cabinet);
        when(secretaireRepository.findByUser_Email("sec@test.com")).thenReturn(Optional.of(secretaire));
        Cabinet autreCabinet = mock(Cabinet.class);
        when(autreCabinet.getId()).thenReturn(UUID.randomUUID());
        Medecin medecin = medecin(mock(User.class), autreCabinet);
        Patient patient = patient(mock(User.class));
        when(patientRepository.findById(patientId)).thenReturn(Optional.of(patient));
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));

        assertThrows(PersonnelleException.class, () -> service.createRendezvousParSecretaire(
                secretaireUser, request(LocalDate.now().plusDays(7),
                        LocalTime.of(9, 0), LocalTime.of(9, 30))));
    }

    @Test
    void createRendezvousParPatient_creeLeRdvEtNotifieLeMedecin() {
        User patientUser = user("patient@test.com", patientUserId, Role.PATIENT);
        Patient patient = patient(patientUser);
        Medecin medecin = medecin(user("medecin@test.com", UUID.randomUUID(), Role.MEDECIN),
                cabinet(UUID.randomUUID()));
        when(patientRepository.findByUser_EmailAndDeletedAtIsNull("patient@test.com"))
                .thenReturn(Optional.of(patient));
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));
        stubCreneauLibre();
        when(rendezvousRepository.save(any(Rendezvous.class))).thenAnswer(inv -> inv.getArgument(0));

        RendezvousResponse result = service.createRendezvousParPatient(patientUser,
                request(LocalDate.now().plusDays(7), LocalTime.of(9, 0), LocalTime.of(9, 30)));

        assertEquals(Status_RendezVous.EN_ATTENTE, result.status());
        verify(notificationService).createForRecipient(any(), any(), any(), anyString(), anyString());
    }

    @Test
    void createRendezvousParPatient_patientSansProfil_lanceException() {
        User patientUser = user("patient@test.com", patientUserId, Role.PATIENT);
        when(patientRepository.findByUser_EmailAndDeletedAtIsNull("patient@test.com"))
                .thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class, () -> service.createRendezvousParPatient(
                patientUser, request(LocalDate.now().plusDays(7),
                        LocalTime.of(9, 0), LocalTime.of(9, 30))));
    }

    @Test
    void createRendezvousParPatient_datePassee_lanceException() {
        User patientUser = user("patient@test.com", patientUserId, Role.PATIENT);
        Patient patient = patient(patientUser);
        Medecin medecin = medecin(mock(User.class), mock(Cabinet.class));
        when(patientRepository.findByUser_EmailAndDeletedAtIsNull("patient@test.com"))
                .thenReturn(Optional.of(patient));
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));

        assertThrows(RendezvousDansLePasseException.class, () -> service.createRendezvousParPatient(
                patientUser, request(LocalDate.now().minusDays(1),
                        LocalTime.of(9, 0), LocalTime.of(9, 30))));
    }

    @Test
    void createRendezvousParPatient_heuresIncoherentes_lanceException() {
        User patientUser = user("patient@test.com", patientUserId, Role.PATIENT);
        Patient patient = patient(patientUser);
        Medecin medecin = medecin(mock(User.class), mock(Cabinet.class));
        when(patientRepository.findByUser_EmailAndDeletedAtIsNull("patient@test.com"))
                .thenReturn(Optional.of(patient));
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));

        assertThrows(PersonnelleException.class, () -> service.createRendezvousParPatient(
                patientUser, request(LocalDate.now().plusDays(7),
                        LocalTime.of(10, 0), LocalTime.of(9, 0))));
    }

    @Test
    void createRendezvousParPatient_horsDisponibilite_lanceException() {
        User patientUser = user("patient@test.com", patientUserId, Role.PATIENT);
        Patient patient = patient(patientUser);
        Medecin medecin = medecin(mock(User.class), mock(Cabinet.class));
        when(patientRepository.findByUser_EmailAndDeletedAtIsNull("patient@test.com"))
                .thenReturn(Optional.of(patient));
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));
        when(disponibiliteRepository.findByMedecin_IdAndJoursemaine(eq(medecinId), any()))
                .thenReturn(List.of());

        assertThrows(PersonnelleException.class, () -> service.createRendezvousParPatient(
                patientUser, request(LocalDate.now().plusDays(7),
                        LocalTime.of(9, 0), LocalTime.of(9, 30))));
    }

    @Test
    void createRendezvousParPatient_creneauDejaReserve_lanceException() {
        User patientUser = user("patient@test.com", patientUserId, Role.PATIENT);
        Patient patient = patient(patientUser);
        when(patientRepository.findByUser_EmailAndDeletedAtIsNull("patient@test.com"))
                .thenReturn(Optional.of(patient));
        Medecin medecin = medecin(mock(User.class), mock(Cabinet.class));
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));
        Disponibilite_Medcin plage = mock(Disponibilite_Medcin.class);
        when(plage.getActif()).thenReturn(true);
        when(plage.getHeur_debut()).thenReturn(LocalTime.of(8, 0));
        when(plage.getHeur_fin()).thenReturn(LocalTime.of(18, 0));
        when(disponibiliteRepository.findByMedecin_IdAndJoursemaine(eq(medecinId), any()))
                .thenReturn(List.of(plage));
        when(indisponibiliteRepository.findByMedecin_Id(medecinId)).thenReturn(List.of());
        Rendezvous existant = mock(Rendezvous.class);
        when(existant.getId()).thenReturn(UUID.randomUUID());
        when(existant.getMedecin()).thenReturn(medecin);
        when(existant.getStatus()).thenReturn(Status_RendezVous.CONFIRME);
        when(existant.getHeureDebut()).thenReturn(LocalTime.of(9, 0));
        when(existant.getHeureFin()).thenReturn(LocalTime.of(10, 0));
        when(rendezvousRepository.findAllByDateRendezvous(any())).thenReturn(List.of(existant));

        assertThrows(RendezvousDejaReserveException.class, () -> service.createRendezvousParPatient(
                patientUser, request(LocalDate.now().plusDays(7),
                        LocalTime.of(9, 30), LocalTime.of(10, 30))));
    }

    @Test
    void annulerRdvParPatient_annuleLeRdvDuPatient() {
        User patientUser = user("patient@test.com", patientUserId, Role.PATIENT);
        Patient patient = patient(patientUser);
        when(patientUser.getId()).thenReturn(patientUserId);
        Medecin medecin = medecin(mock(User.class), mock(Cabinet.class));
        Rendezvous rdv = rendezvous(patient, medecin, Status_RendezVous.EN_ATTENTE);
        when(rendezvousRepository.findById(rdv.getId())).thenReturn(Optional.of(rdv));
        when(rendezvousRepository.save(rdv)).thenReturn(rdv);

        RendezvousResponse result = service.annulerRdvParPatient(patientUser, rdv.getId());

        assertEquals(Status_RendezVous.ANNULE, result.status());
        verify(notificationService).createForRecipient(any(), any(), any(), anyString(), anyString());
    }

    @Test
    void annulerRdvParPatient_pasProprietaire_lanceException() {
        User patientUser = user("patient@test.com", patientUserId, Role.PATIENT);
        User autreUser = user("autre@test.com", UUID.randomUUID(), Role.PATIENT);
        Rendezvous rdv = rendezvous(patient(autreUser), medecin(mock(User.class), mock(Cabinet.class)),
                Status_RendezVous.EN_ATTENTE);
        when(rendezvousRepository.findById(rdv.getId())).thenReturn(Optional.of(rdv));

        assertThrows(PersonnelleException.class,
                () -> service.annulerRdvParPatient(patientUser, rdv.getId()));
    }

    @Test
    void annulerRdvParPatient_rdvTermine_lanceException() {
        User patientUser = user("patient@test.com", patientUserId, Role.PATIENT);
        Rendezvous rdv = rendezvous(patient(patientUser), medecin(mock(User.class), mock(Cabinet.class)),
                Status_RendezVous.TERMINE);
        when(rendezvousRepository.findById(rdv.getId())).thenReturn(Optional.of(rdv));

        assertThrows(PersonnelleException.class,
                () -> service.annulerRdvParPatient(patientUser, rdv.getId()));
    }

    @Test
    void modifierRdvParPatient_reporteLeRdv() {
        User patientUser = user("patient@test.com", patientUserId, Role.PATIENT);
        Patient patient = patient(patientUser);
        Medecin medecin = medecin(mock(User.class), mock(Cabinet.class));
        Rendezvous rdv = rendezvous(patient, medecin, Status_RendezVous.CONFIRME);
        when(rendezvousRepository.findById(rdv.getId())).thenReturn(Optional.of(rdv));
        stubCreneauLibre();
        when(rendezvousRepository.save(rdv)).thenReturn(rdv);

        LocalDate nouvelleDate = LocalDate.now().plusDays(10);
        RendezvousResponse result = service.modifierRdvParPatient(patientUser, rdv.getId(),
                new RendezvousUpdateRequest(nouvelleDate, LocalTime.of(11, 0), LocalTime.of(11, 30), "Report"));

        assertEquals(nouvelleDate, result.dateRendezvous());
        assertEquals(Status_RendezVous.EN_ATTENTE, result.status());
        assertEquals("Report", result.motif());
        verify(notificationService).createForRecipient(any(), any(), any(), anyString(), anyString());
    }

    @Test
    void estCreneauLibre_retourneVraiSiAucunRdv() {
        Medecin medecin = medecin(mock(User.class), mock(Cabinet.class));
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));
        when(indisponibiliteRepository.findByMedecin_Id(medecinId)).thenReturn(List.of());
        when(rendezvousRepository.findAllByDateRendezvous(any())).thenReturn(List.of());

        assertTrue(service.estCreneauLibre(medecinId, LocalDate.now().plusDays(7),
                LocalTime.of(9, 0), LocalTime.of(9, 30)));
    }

    @Test
    void estCreneauLibre_retourneFauxSiIndisponible() {
        Medecin medecin = medecin(mock(User.class), mock(Cabinet.class));
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));
        com.OS.ClinicOs.planning.entity.Indisponibilite ind = mock(
                com.OS.ClinicOs.planning.entity.Indisponibilite.class);
        when(ind.getDate_debut()).thenReturn(LocalDate.now().plusDays(7).atStartOfDay());
        when(ind.getDate_fin()).thenReturn(LocalDate.now().plusDays(8).atStartOfDay());
        when(indisponibiliteRepository.findByMedecin_Id(medecinId)).thenReturn(List.of(ind));

        assertFalse(service.estCreneauLibre(medecinId, LocalDate.now().plusDays(7),
                LocalTime.of(9, 0), LocalTime.of(9, 30)));
    }

    @Test
    void getCreneauxDuMedecin_genereLesCreneauxLibres() {
        Medecin medecin = medecin(mock(User.class), mock(Cabinet.class));
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));
        Disponibilite_Medcin plage = mock(Disponibilite_Medcin.class);
        when(plage.getActif()).thenReturn(true);
        when(plage.getHeur_debut()).thenReturn(LocalTime.of(9, 0));
        when(plage.getHeur_fin()).thenReturn(LocalTime.of(10, 0));
        when(plage.getDure_creneau()).thenReturn(30);
        when(disponibiliteRepository.findByMedecin_IdAndJoursemaine(eq(medecinId), any()))
                .thenReturn(List.of(plage));
        when(indisponibiliteRepository.findByMedecin_Id(medecinId)).thenReturn(List.of());
        when(rendezvousRepository.findAllByDateRendezvous(any())).thenReturn(List.of());

        List<CreneauDisponibiliteResponse> result = service.getCreneauxDuMedecin(
                medecinId, LocalDate.now().plusDays(7));

        assertEquals(2, result.size());
        assertTrue(result.get(0).libre());
        assertEquals(LocalTime.of(9, 30), result.get(1).heureDebut());
    }

    @Test
    void getRdvDuCabinetParAdmin_retourneLesRdvDuCabinet() {
        UUID adminId = UUID.randomUUID();
        User admin = user("admin@test.com", adminId, Role.ADMIN);
        Cabinet cabinet = cabinet(adminId);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));
        when(rendezvousRepository.findAllByMedecin_Cabinet_Id(cabinetId)).thenReturn(List.of());

        assertTrue(service.getRdvDuCabinetParAdmin(admin, cabinetId).isEmpty());
    }

    @Test
    void getRdvDuCabinetParAdmin_cabinetDUnAutreAdmin_lanceException() {
        User admin = user("admin@test.com", UUID.randomUUID(), Role.ADMIN);
        Cabinet autreCabinet = cabinet(UUID.randomUUID());
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(autreCabinet));

        assertThrows(PersonnelleException.class,
                () -> service.getRdvDuCabinetParAdmin(admin, cabinetId));
    }

    @Test
    void getRdvDuCabinetParSecretaire_sansCabinet_lanceException() {
        User secretaire = user("sec@test.com", UUID.randomUUID(), Role.SECRETAIRE);
        when(secretaireRepository.findByUser_Email("sec@test.com")).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> service.getRdvDuCabinetParSecretaire(secretaire));
    }

    @Test
    void getRdvDuCabinetParSecretaire_retourneLesRdv() {
        User secretaire = user("sec@test.com", UUID.randomUUID(), Role.SECRETAIRE);
        Secretaire entity = mock(Secretaire.class);
        Cabinet cabinet = cabinet(UUID.randomUUID());
        when(entity.getCabinet()).thenReturn(cabinet);
        when(secretaireRepository.findByUser_Email("sec@test.com")).thenReturn(Optional.of(entity));
        when(rendezvousRepository.findAllByMedecin_Cabinet_Id(any())).thenReturn(List.of());

        assertTrue(service.getRdvDuCabinetParSecretaire(secretaire).isEmpty());
    }

    @Test
    void confirmerRendezVous_medecinConfirmeEtNotifieLePatient() {
        User medecinUser = user("medecin@test.com", UUID.randomUUID(), Role.MEDECIN);
        User patientUser = user("patient@test.com", patientUserId, Role.PATIENT);
        Patient patient = patient(patientUser);
        Medecin medecin = medecin(medecinUser, mock(Cabinet.class));
        when(medecinUser.getMedecin()).thenReturn(medecin);
        Rendezvous rdv = rendezvous(patient, medecin, Status_RendezVous.EN_ATTENTE);
        when(rendezvousRepository.findById(rdv.getId())).thenReturn(Optional.of(rdv));
        when(rendezvousRepository.save(rdv)).thenReturn(rdv);

        RendezvousResponse result = service.confirmerRendezVous(medecinUser, rdv.getId());

        assertEquals(Status_RendezVous.CONFIRME, result.status());
        verify(notificationService).createForRecipient(any(), any(), any(), anyString(), anyString());
    }

    @Test
    void annulerRendezVous_adminAnnuleLeRdv() {
        UUID adminId = UUID.randomUUID();
        User admin = user("admin@test.com", adminId, Role.ADMIN);
        Cabinet cabinet = cabinet(adminId);
        Medecin medecin = medecin(mock(User.class), cabinet);
        Rendezvous rdv = rendezvous(patient(mock(User.class)), medecin, Status_RendezVous.EN_ATTENTE);
        when(rendezvousRepository.findById(rdv.getId())).thenReturn(Optional.of(rdv));
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));
        when(rendezvousRepository.save(rdv)).thenReturn(rdv);

        RendezvousResponse result = service.annulerRendezVous(admin, rdv.getId());

        assertEquals(Status_RendezVous.ANNULE, result.status());
    }

    @Test
    void changerStatut_acteurNull_lanceException() {
        Rendezvous rdv = rendezvous(patient(mock(User.class)),
                medecin(mock(User.class), mock(Cabinet.class)), Status_RendezVous.EN_ATTENTE);
        when(rendezvousRepository.findById(rdv.getId())).thenReturn(Optional.of(rdv));

        assertThrows(PersonnelleException.class,
                () -> service.terminerRendezVous(null, rdv.getId()));
    }

    @Test
    void changerStatut_rolePatient_lanceException() {
        User patientUser = user("patient@test.com", patientUserId, Role.PATIENT);
        Rendezvous rdv = rendezvous(patient(patientUser),
                medecin(mock(User.class), mock(Cabinet.class)), Status_RendezVous.EN_ATTENTE);
        when(rendezvousRepository.findById(rdv.getId())).thenReturn(Optional.of(rdv));

        assertThrows(PersonnelleException.class,
                () -> service.marquerAbsent(patientUser, rdv.getId()));
    }

    @Test
    void changerStatut_medecinNonConcerne_lanceException() {
        User medecinUser = user("medecin@test.com", UUID.randomUUID(), Role.MEDECIN);
        Medecin autreMedecin = medecin(mock(User.class), mock(Cabinet.class));
        when(medecinUser.getMedecin()).thenReturn(autreMedecin);
        Rendezvous rdv = rendezvous(patient(mock(User.class)),
                medecin(mock(User.class), mock(Cabinet.class)), Status_RendezVous.EN_ATTENTE);
        when(rdv.getMedecin().getId()).thenReturn(UUID.randomUUID());
        when(rendezvousRepository.findById(rdv.getId())).thenReturn(Optional.of(rdv));

        assertThrows(PersonnelleException.class,
                () -> service.confirmerRendezVous(medecinUser, rdv.getId()));
    }

    @Test
    void terminerRendezVous_metLeStatutTermine() {
        User medecinUser = user("medecin@test.com", UUID.randomUUID(), Role.MEDECIN);
        Medecin medecin = medecin(medecinUser, mock(Cabinet.class));
        when(medecinUser.getMedecin()).thenReturn(medecin);
        Rendezvous rdv = rendezvous(patient(mock(User.class)), medecin, Status_RendezVous.CONFIRME);
        when(rendezvousRepository.findById(rdv.getId())).thenReturn(Optional.of(rdv));
        when(rendezvousRepository.save(rdv)).thenReturn(rdv);

        assertEquals(Status_RendezVous.TERMINE,
                service.terminerRendezVous(medecinUser, rdv.getId()).status());
    }

    @Test
    void remettreEnAttente_metLeStatutEnAttente() {
        User medecinUser = user("medecin@test.com", UUID.randomUUID(), Role.MEDECIN);
        Medecin medecin = medecin(medecinUser, mock(Cabinet.class));
        when(medecinUser.getMedecin()).thenReturn(medecin);
        Rendezvous rdv = rendezvous(patient(mock(User.class)), medecin, Status_RendezVous.ABSENT);
        when(rendezvousRepository.findById(rdv.getId())).thenReturn(Optional.of(rdv));
        when(rendezvousRepository.save(rdv)).thenReturn(rdv);

        assertEquals(Status_RendezVous.EN_ATTENTE,
                service.remettreEnAttente(medecinUser, rdv.getId()).status());
    }

    @Test
    void getALlRendezVousCabinet_medecinInexistant_lanceException() {
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> service.getALlRendezVousCabinet(medecinId));
    }

    @Test
    void getRdvParPatient_retourneLesRdvDuPatient() {
        Patient patient = patient(mock(User.class));
        when(rendezvousRepository.findAllByPatient(patient)).thenReturn(List.of());

        assertTrue(service.getRdvParPatient(patient).isEmpty());
    }

    @Test
    void getRdvDeMonCabinetParMedecin_retourneLesRdvDuMedecin() {
        Medecin medecin = medecin(mock(User.class), mock(Cabinet.class));
        when(rendezvousRepository.findAllByMedecin(medecin)).thenReturn(List.of());

        assertTrue(service.getRdvDeMonCabinetParMedecin(medecin).isEmpty());
    }
}
