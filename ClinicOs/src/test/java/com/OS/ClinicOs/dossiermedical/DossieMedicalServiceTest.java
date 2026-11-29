package com.OS.ClinicOs.dossiermedical;

import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.cabinet.repository.CabinetRepository;
import com.OS.ClinicOs.dossiermedical.dto.DossieMedicaleRequest;
import com.OS.ClinicOs.dossiermedical.dto.DossieMedicaleUpdateRequest;
import com.OS.ClinicOs.dossiermedical.entity.DocumentMedical;
import com.OS.ClinicOs.dossiermedical.entity.Dossier_medical;
import com.OS.ClinicOs.dossiermedical.repository.DocumentMedicalRepository;
import com.OS.ClinicOs.dossiermedical.repository.DossiermedicalRepository;
import com.OS.ClinicOs.dossiermedical.services.DossieMedicalService;
import com.OS.ClinicOs.dossiermedical.services.DossierAffectationService;
import com.OS.ClinicOs.medecin.entity.Medecin;
import com.OS.ClinicOs.medecin.repository.MedecinRepository;
import com.OS.ClinicOs.notification.services.NotificationService;
import com.OS.ClinicOs.renezvous.repository.RendezvousRepository;
import com.OS.ClinicOs.secretaire.entity.Secretaire;
import com.OS.ClinicOs.secretaire.repository.SecretaireRepository;
import com.OS.ClinicOs.shared.email.EmailService;
import com.OS.ClinicOs.shared.exception.exception_per.PersonnelleException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.shared.storage.FileStorageService;
import com.OS.ClinicOs.user.entity.User;
import com.OS.ClinicOs.user.entity.Enum.Role;
import com.OS.ClinicOs.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springdoc.core.service.GenericResponseService;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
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

    @Mock private DossierAffectationService affectationService;
    @Mock private FileStorageService fileStorageService;
    @Mock private DocumentMedicalRepository documentMedicalRepository;

    private DossieMedicalService service;
    private User acteurAdmin;

    @BeforeEach
    void setUp() {
        service = new DossieMedicalService(userRepository, dossiermedicalRepository,
                cabinetRepository, secretaireRepository, affectationService,
                fileStorageService, documentMedicalRepository);
    }

    @Test
    void createNewMedicaldocs_demandeUneValidationAuPatient() {
        DossieMedicaleRequest request = new DossieMedicaleRequest(
                "patient@test.com", "Diagnostic", "Observation", "Traitement",
                UUID.randomUUID(), LocalDateTime.now());
        var result = service.CreateNewMedicaldocs("medecin@test.com", request);
        assertEquals(HttpStatus.CREATED, result.getStatusCode());
        verify(affectationService).creer("medecin@test.com", request);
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

    private Dossier_medical dossierAvecAccesAdmin(UUID dossierId, UUID cabinetId) {
        User admin = mock(User.class);
        when(admin.getId()).thenReturn(cabinetId);
        Cabinet cabinet = mock(Cabinet.class);
        when(cabinet.getAdmin()).thenReturn(admin);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));

        Cabinet cabinetMedecin = mock(Cabinet.class);
        when(cabinetMedecin.getId()).thenReturn(cabinetId);
        Medecin medecin = mock(Medecin.class);
        when(medecin.getCabinet()).thenReturn(cabinetMedecin);

        Dossier_medical dossier = mock(Dossier_medical.class);
        when(dossier.getMedecin()).thenReturn(medecin);
        when(dossier.getDocuments()).thenReturn(new ArrayList<>());
        when(dossiermedicalRepository.findById(dossierId)).thenReturn(Optional.of(dossier));
        when(dossiermedicalRepository.save(dossier)).thenReturn(dossier);

        acteurAdmin = mock(User.class);
        when(acteurAdmin.getRole()).thenReturn(Role.ADMIN);
        when(acteurAdmin.getId()).thenReturn(cabinetId);
        return dossier;
    }

    @Test
    void uploadFolder_enregistreLesDocumentsEtLeLienDuDossier() throws IOException {
        UUID dossierId = UUID.randomUUID();
        UUID cabinetId = UUID.randomUUID();
        dossierAvecAccesAdmin(dossierId, cabinetId);

        List<MultipartFile> files = List.of(new MockMultipartFile(
                "files", "analyse.pdf", "application/pdf", "contenu".getBytes()));
        String chemin = "dossiers/" + dossierId + "/folder-uuid/file-uuid.pdf";
        when(fileStorageService.storeDossierFolder(dossierId, files)).thenReturn(List.of(chemin));
        when(fileStorageService.getUrlFor(anyString()))
                .thenAnswer(invocation -> "/uploads/" + invocation.getArgument(0));
        when(documentMedicalRepository.save(any(DocumentMedical.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        assertNotNull(service.uploadFolder(acteurAdmin, dossierId, files));
        verify(documentMedicalRepository).save(any(DocumentMedical.class));
        verify(dossiermedicalRepository).findById(dossierId);
    }

    @Test
    void uploadFolder_dossierInexistant_lanceException() {
        UUID dossierId = UUID.randomUUID();
        when(dossiermedicalRepository.findById(dossierId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> service.uploadFolder(mock(User.class), dossierId, List.of()));
    }

    @Test
    void uploadFolder_fichiersVides_lanceException() throws IOException {
        UUID dossierId = UUID.randomUUID();
        UUID cabinetId = UUID.randomUUID();
        dossierAvecAccesAdmin(dossierId, cabinetId);
        when(fileStorageService.storeDossierFolder(dossierId, List.of()))
                .thenThrow(new IllegalArgumentException("Le dossier ne contient aucun fichier"));

        assertThrows(PersonnelleException.class,
                () -> service.uploadFolder(acteurAdmin, dossierId, List.of()));
    }
}
