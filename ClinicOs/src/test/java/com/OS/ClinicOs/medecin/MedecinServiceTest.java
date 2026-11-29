package com.OS.ClinicOs.medecin;

import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.cabinet.repository.CabinetRepository;
import com.OS.ClinicOs.medecin.dto.MedecinAccountRequest;
import com.OS.ClinicOs.medecin.dto.MedecinAccountResponse;
import com.OS.ClinicOs.medecin.dto.MedecinImportResult;
import com.OS.ClinicOs.medecin.dto.MedecinRequest;
import com.OS.ClinicOs.medecin.dto.MedecinResponse;
import com.OS.ClinicOs.medecin.dto.MedecinSelfUpdateRequest;
import com.OS.ClinicOs.medecin.dto.UpdateMedecinRequest;
import com.OS.ClinicOs.medecin.entity.Medecin;
import com.OS.ClinicOs.medecin.repository.MedecinRepository;
import com.OS.ClinicOs.medecin.services.MedcinServiceImp;
import com.OS.ClinicOs.notification.services.NotificationService;
import com.OS.ClinicOs.shared.email.EmailService;
import com.OS.ClinicOs.shared.exception.exception_per.AccountExisteException;
import com.OS.ClinicOs.shared.exception.exception_per.PersonnelleException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.shared.utils.PasswordGenerator;
import com.OS.ClinicOs.user.entity.User;
import com.OS.ClinicOs.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class MedecinServiceTest {

    @Mock private MedecinRepository medecinRepository;
    @Mock private UserRepository userRepository;
    @Mock private CabinetRepository cabinetRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private EmailService emailService;
    @Mock private PasswordGenerator passwordGenerator;
    @Mock private NotificationService notificationService;

    private MedcinServiceImp service;
    private UUID cabinetId;

    @BeforeEach
    void setUp() {
        service = new MedcinServiceImp(
                medecinRepository,
                userRepository,
                cabinetRepository,
                passwordEncoder,
                emailService,
                passwordGenerator,
                notificationService
        );
        cabinetId = UUID.randomUUID();
    }

    private MedecinRequest medecinRequest() {
        return new MedecinRequest("Dupont", "Jean", "Cardiologie", "ORD-001",
                "0600000000", "Biographie", 10, cabinetId);
    }

    @Test
    void createMedecin_sauvegardeEtRetourneLaReponse() {
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(mock(Cabinet.class)));
        when(medecinRepository.existsByNumeroOrderAndDeletedAtIsNull("ORD-001")).thenReturn(false);
        when(medecinRepository.save(any(Medecin.class))).thenAnswer(invocation -> invocation.getArgument(0));

        MedecinResponse result = service.CreateMedecin(medecinRequest());

        assertEquals("Dupont", result.nom());
        assertEquals("ORD-001", result.numeroOrder());
        verify(medecinRepository).save(any(Medecin.class));
    }

    @Test
    void createMedecin_cabinetInexistant_lanceException() {
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class, () -> service.CreateMedecin(medecinRequest()));
    }

    @Test
    void createMedecin_numeroOrderDejaUtilise_lanceException() {
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(mock(Cabinet.class)));
        when(medecinRepository.existsByNumeroOrderAndDeletedAtIsNull("ORD-001")).thenReturn(true);

        assertThrows(AccountExisteException.class, () -> service.CreateMedecin(medecinRequest()));
        verify(medecinRepository, never()).save(any());
    }

    @Test
    void getMedecinById_retourneLeMedecin() {
        UUID medecinId = UUID.randomUUID();
        Medecin medecin = mock(Medecin.class);
        when(medecin.getId()).thenReturn(medecinId);
        when(medecin.getNom()).thenReturn("Dupont");
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));

        MedecinResponse result = service.GetMedecinById(medecinId);

        assertEquals(medecinId, result.id());
        assertEquals("Dupont", result.nom());
    }

    @Test
    void getMedecinById_inexistant_lanceException() {
        UUID medecinId = UUID.randomUUID();
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class, () -> service.GetMedecinById(medecinId));
    }

    @Test
    void getMonProfil_mappeLeMedecinConnecte() {
        Medecin medecin = mock(Medecin.class);
        when(medecin.getNom()).thenReturn("Dupont");

        assertEquals("Dupont", service.GetMonProfil(medecin).nom());
    }

    @Test
    void updatePhoto_sauvegardeLaNouvelleUrl() {
        Medecin medecin = mock(Medecin.class);
        when(medecinRepository.save(medecin)).thenReturn(medecin);
        when(medecin.getPhotoUrl()).thenReturn("/uploads/photo.png");

        MedecinResponse result = service.updatePhoto(medecin, "/uploads/photo.png");

        assertEquals("/uploads/photo.png", result.photoUrl());
        verify(medecin).setPhotoUrl("/uploads/photo.png");
    }

    @Test
    void updateMonProfil_metAJourLesChampsFournis() {
        Medecin medecin = mock(Medecin.class);
        when(medecinRepository.save(medecin)).thenReturn(medecin);
        MedecinSelfUpdateRequest data = new MedecinSelfUpdateRequest("  Cardiologie  ", "0611223344", "bio", 12);

        service.UpdateMonProfil(medecin, data);

        verify(medecin).setSpecialite("Cardiologie");
        verify(medecin).setTeliphone("0611223344");
        verify(medecin).setAnneesExperience(12);
    }

    @Test
    void updateMonProfil_anneesInvalides_lanceException() {
        Medecin medecin = mock(Medecin.class);
        MedecinSelfUpdateRequest data = new MedecinSelfUpdateRequest(null, null, null, 120);

        assertThrows(PersonnelleException.class, () -> service.UpdateMonProfil(medecin, data));
    }

    @Test
    void updateMedecinData_metAJourEtRetourne200() {
        UUID medecinId = UUID.randomUUID();
        Medecin medecin = mock(Medecin.class);
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));
        UpdateMedecinRequest request = new UpdateMedecinRequest(medecinId, "Martin", "Paul",
                "Dermatologie", "ORD-002", "0700000000", "bio", 8);

        ResponseEntity<String> result = service.UpdateMedecinData(request);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(medecin).setNom("Martin");
        verify(medecin).setSpecialite("Dermatologie");
        verify(medecin).setAnneesExperience(8);
        verify(medecinRepository).save(medecin);
    }

    @Test
    void deleteMedecin_poseLaDateDeSuppression() {
        UUID medecinId = UUID.randomUUID();
        Medecin medecin = mock(Medecin.class);
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));

        ResponseEntity<String> result = service.deleteMedecin(medecinId);

        assertEquals("Medecin soft-deleted with succes ", result.getBody());
        verify(medecin).setDeletedAt(any());
        verify(medecinRepository).save(medecin);
    }

    @Test
    void restoreMedecin_restaureUnMedecinSupprime() {
        UUID medecinId = UUID.randomUUID();
        Medecin medecin = mock(Medecin.class);
        when(medecin.isDeleted()).thenReturn(true);
        when(medecinRepository.findByIdIncludingDeleted(medecinId)).thenReturn(Optional.of(medecin));

        ResponseEntity<String> result = service.restoreMedecin(medecinId);

        assertEquals("Medecin restored with succes ", result.getBody());
        verify(medecin).setDeletedAt(null);
        verify(medecinRepository).save(medecin);
    }

    @Test
    void restoreMedecin_nonSupprime_neRestaurePas() {
        UUID medecinId = UUID.randomUUID();
        Medecin medecin = mock(Medecin.class);
        when(medecin.isDeleted()).thenReturn(false);
        when(medecinRepository.findByIdIncludingDeleted(medecinId)).thenReturn(Optional.of(medecin));

        ResponseEntity<String> result = service.restoreMedecin(medecinId);

        assertEquals("Medecin is not deleted ", result.getBody());
        verify(medecinRepository, never()).save(any());
    }

    @Test
    void getAllMedecinByCabinet_retourneLaListe() {
        when(medecinRepository.findByCabinet_Id(cabinetId))
                .thenReturn(List.of(mock(Medecin.class), mock(Medecin.class)));

        assertEquals(2, service.getALlMedecinByCabinet(cabinetId).size());
    }

    @Test
    void createMedecinAccount_creeLeCompteEtEnvoieLEmail() {
        UUID medecinId = UUID.randomUUID();
        Medecin medecin = mock(Medecin.class);
        when(medecin.getId()).thenReturn(medecinId);
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));
        when(userRepository.findByEmailAndDeletedAtIsNull("medecin@test.com")).thenReturn(null);
        when(passwordGenerator.generateRandomPassword()).thenReturn("pwd123");
        when(passwordEncoder.encode("pwd123")).thenReturn("encoded");
        User savedUser = mock(User.class);
        when(savedUser.getEmail()).thenReturn("medecin@test.com");
        when(savedUser.getName()).thenReturn("Dupont Jean");
        when(userRepository.save(any(User.class))).thenReturn(savedUser);

        MedecinAccountResponse result = service.CreateMedecinAccount(
                new MedecinAccountRequest(medecinId, "medecin@test.com"));

        assertEquals(medecinId, result.medecinId());
        assertEquals("medecin@test.com", result.email());
        assertEquals("pwd123", result.generatedPassword());
        verify(emailService).sendAccountCreatedEmail(
                "medecin@test.com", "Dupont Jean", "medecin@test.com", "pwd123");
        verify(notificationService).createForRecipient(any(), any(), any(), anyString(), anyString());
    }

    @Test
    void createMedecinAccount_compteDejaRattache_lanceException() {
        UUID medecinId = UUID.randomUUID();
        Medecin medecin = mock(Medecin.class);
        when(medecin.getUser()).thenReturn(mock(User.class));
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));

        assertThrows(AccountExisteException.class, () -> service.CreateMedecinAccount(
                new MedecinAccountRequest(medecinId, "medecin@test.com")));
    }

    @Test
    void createMedecinAccount_emailDejaUtilise_lanceException() {
        UUID medecinId = UUID.randomUUID();
        Medecin medecin = mock(Medecin.class);
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));
        when(userRepository.findByEmailAndDeletedAtIsNull("medecin@test.com")).thenReturn(mock(User.class));

        assertThrows(AccountExisteException.class, () -> service.CreateMedecinAccount(
                new MedecinAccountRequest(medecinId, "medecin@test.com")));
    }

    @Test
    void importMedecins_importeUnCsvValide() {
        String csv = "nom,prenom,specialite,numeroOrder,teliphone,biographie,anneesExperience\n"
                + "Dupont,Jean,Cardiologie,ORD-001,0600000000,bio,5\n";
        MockMultipartFile file = new MockMultipartFile("file", "medecins.csv", "text/csv",
                csv.getBytes(StandardCharsets.UTF_8));
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(mock(Cabinet.class)));
        when(medecinRepository.existsByNumeroOrderAndDeletedAtIsNull("ORD-001")).thenReturn(false);

        MedecinImportResult result = service.importMedecins(file, cabinetId);

        assertEquals(1, result.totalRows());
        assertEquals(1, result.importes());
        assertTrue(result.erreurs().isEmpty());
        verify(medecinRepository).save(any(Medecin.class));
    }

    @Test
    void importMedecins_ligneInvalide_estSignaleeDansLesErreurs() {
        String csv = "nom,prenom,specialite,numeroOrder,anneesExperience\n"
                + ",,Cardiologie,ORD-001,abc\n";
        MockMultipartFile file = new MockMultipartFile("file", "medecins.csv", "text/csv",
                csv.getBytes(StandardCharsets.UTF_8));
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(mock(Cabinet.class)));

        MedecinImportResult result = service.importMedecins(file, cabinetId);

        assertEquals(0, result.importes());
        assertEquals(1, result.erreurs().size());
    }

    @Test
    void importMedecins_fichierVide_lanceException() {
        MockMultipartFile file = new MockMultipartFile("file", "medecins.csv", "text/csv", new byte[0]);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(mock(Cabinet.class)));

        assertThrows(PersonnelleException.class, () -> service.importMedecins(file, cabinetId));
    }

    @Test
    void importMedecins_formatNonSupporte_lanceException() {
        MockMultipartFile file = new MockMultipartFile("file", "medecins.txt", "text/plain",
                "contenu".getBytes(StandardCharsets.UTF_8));
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(mock(Cabinet.class)));

        assertThrows(PersonnelleException.class, () -> service.importMedecins(file, cabinetId));
    }

    @Test
    void exportMedecinsCsv_retourneUnFichierNonVide() {
        when(medecinRepository.findByCabinet_Id(cabinetId)).thenReturn(List.of(mock(Medecin.class)));

        byte[] result = service.exportMedecinsCsv(cabinetId);

        assertTrue(result.length > 0);
    }

    @Test
    void exportMedecinsExcel_retourneUnFichierNonVide() {
        when(medecinRepository.findByCabinet_Id(cabinetId)).thenReturn(List.of(mock(Medecin.class)));

        byte[] result = service.exportMedecinsExcel(cabinetId);

        assertTrue(result.length > 0);
    }

    @Test
    void importMedecins_csvSansAnneesExperience_importeAvecZero() {
        String csv = "nom,prenom,specialite,numeroOrder\nDupont,Jean,Cardiologie,ORD-010\n";
        MockMultipartFile file = new MockMultipartFile("file", "medecins.csv", "text/csv",
                csv.getBytes(StandardCharsets.UTF_8));
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(mock(Cabinet.class)));
        when(medecinRepository.existsByNumeroOrderAndDeletedAtIsNull("ORD-010")).thenReturn(false);

        MedecinImportResult result = service.importMedecins(file, cabinetId);

        assertEquals(1, result.importes());
        verify(medecinRepository).save(any(Medecin.class));
    }

    @Test
    void updateMedecinData_medecinInexistant_lanceException() {
        UUID medecinId = UUID.randomUUID();
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class, () -> service.UpdateMedecinData(
                new UpdateMedecinRequest(medecinId, null, null, null, null, null, null, 0)));
    }

    @Test
    void createMedecinAccount_medecinInexistant_lanceException() {
        UUID medecinId = UUID.randomUUID();
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class, () -> service.CreateMedecinAccount(
                new MedecinAccountRequest(medecinId, "medecin@test.com")));
    }

    @Test
    void mapToResponse_sansCompte_neRenseignePasDEmail() {
        Medecin medecin = mock(Medecin.class);
        when(medecin.getUser()).thenReturn(null);

        MedecinResponse response = service.GetMonProfil(medecin);

        assertNull(response.email());
        assertEquals(false, response.hasAccount());
    }
}
