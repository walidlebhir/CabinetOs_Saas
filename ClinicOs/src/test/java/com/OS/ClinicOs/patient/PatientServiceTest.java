package com.OS.ClinicOs.patient;

import com.OS.ClinicOs.patient.dto.PatientAccountRequest;
import com.OS.ClinicOs.patient.dto.PatientAccountResponse;
import com.OS.ClinicOs.patient.dto.PatientInfoRequest;
import com.OS.ClinicOs.patient.dto.PatientResponse;
import com.OS.ClinicOs.patient.entity.Enum.SEX;
import com.OS.ClinicOs.patient.entity.Patient;
import com.OS.ClinicOs.patient.repository.PatientRepository;
import com.OS.ClinicOs.patient.Services.PatientService;
import com.OS.ClinicOs.shared.email.EmailService;
import com.OS.ClinicOs.shared.exception.exception_per.AccountExisteException;
import com.OS.ClinicOs.shared.exception.exception_per.PersonnelleException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.shared.storage.FileStorageService;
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
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class PatientServiceTest {

    @Mock private PatientRepository patientRepository;
    @Mock private UserRepository userRepository;
    @Mock private FileStorageService fileStorageService;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private PasswordGenerator passwordGenerator;
    @Mock private EmailService emailService;

    private PatientService service;
    private UserDetails userDetails;

    @BeforeEach
    void setUp() {
        service = new PatientService(
                patientRepository,
                userRepository,
                fileStorageService,
                passwordEncoder,
                passwordGenerator,
                emailService
        );
        userDetails = mock(UserDetails.class);
        when(userDetails.getUsername()).thenReturn("patient@test.com");
    }

    private PatientInfoRequest infoRequest() {
        return new PatientInfoRequest(LocalDate.of(1990, 5, 10), SEX.HOME, "A+",
                "Aucune", "Aucun", "12 rue Test", "Rabat");
    }

    private User stubPatientConnecte(Patient patient) {
        User user = mock(User.class);
        when(user.getEmail()).thenReturn("patient@test.com");
        when(userRepository.findByEmailAndDeletedAtIsNull("patient@test.com")).thenReturn(user);
        when(patientRepository.findByUser_EmailAndDeletedAtIsNull("patient@test.com"))
                .thenReturn(Optional.of(patient));
        return user;
    }

    @Test
    void ajouterInfoPatient_ajouteLesInformations() {
        Patient patient = mock(Patient.class);
        stubPatientConnecte(patient);

        ResponseEntity<String> result = service.AjouterInfoPatient(infoRequest(), userDetails);

        assertEquals(HttpStatus.CREATED, result.getStatusCode());
        verify(patient).setVille("Rabat");
        verify(patientRepository).save(patient);
    }

    @Test
    void ajouterInfoPatient_infosDejaPresentes_lanceException() {
        Patient patient = mock(Patient.class);
        when(patient.getDate_naissance()).thenReturn(LocalDate.of(1990, 5, 10));
        stubPatientConnecte(patient);

        assertThrows(PersonnelleException.class,
                () -> service.AjouterInfoPatient(infoRequest(), userDetails));
    }

    @Test
    void updateInfoPatient_metAJourLesInformations() {
        Patient patient = mock(Patient.class);
        stubPatientConnecte(patient);

        ResponseEntity<String> result = service.UpdateInfoPatient(infoRequest(), userDetails);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(patient).setDate_naissance(LocalDate.of(1990, 5, 10));
        verify(patientRepository).save(patient);
    }

    @Test
    void getInfoPatient_retourneLeProfil() {
        Patient patient = mock(Patient.class);
        User user = stubPatientConnecte(patient);
        when(patient.getUser()).thenReturn(user);
        when(user.getName()).thenReturn("Patient Test");

        PatientResponse result = service.getInfoPatient(userDetails);

        assertEquals("Patient Test", result.name());
    }

    @Test
    void getInfoPatient_utilisateurInexistant_lanceException() {
        when(userRepository.findByEmailAndDeletedAtIsNull("patient@test.com")).thenReturn(null);

        assertThrows(RessourceNotFoundException.class, () -> service.getInfoPatient(userDetails));
    }

    @Test
    void getInfoPatient_profilPatientInexistant_lanceException() {
        User user = mock(User.class);
        when(user.getEmail()).thenReturn("patient@test.com");
        when(userRepository.findByEmailAndDeletedAtIsNull("patient@test.com")).thenReturn(user);
        when(patientRepository.findByUser_EmailAndDeletedAtIsNull("patient@test.com"))
                .thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class, () -> service.getInfoPatient(userDetails));
    }

    @Test
    void createPatientAccount_creeLeCompteEtEnvoieLesIdentifiants() {
        PatientAccountRequest request = new PatientAccountRequest(
                "Patient Test", "newpatient@test.com", LocalDate.of(1990, 5, 10), SEX.FEM,
                "O+", null, null, "Adresse", "Rabat");
        when(userRepository.findByEmailAndDeletedAtIsNull("newpatient@test.com")).thenReturn(null);
        when(passwordGenerator.generateRandomPassword()).thenReturn("pwd123");
        when(passwordEncoder.encode("pwd123")).thenReturn("encoded");
        User savedUser = mock(User.class);
        when(savedUser.getEmail()).thenReturn("newpatient@test.com");
        when(savedUser.getName()).thenReturn("Patient Test");
        when(userRepository.save(any(User.class))).thenReturn(savedUser);
        Patient savedPatient = mock(Patient.class);
        UUID patientId = UUID.randomUUID();
        when(savedPatient.getId()).thenReturn(patientId);
        when(patientRepository.save(any(Patient.class))).thenReturn(savedPatient);

        PatientAccountResponse result = service.CreatePatientAccount(request);

        assertEquals(patientId, result.patientId());
        assertEquals("newpatient@test.com", result.email());
        assertEquals("pwd123", result.generatedPassword());
        verify(emailService).sendPatientAccountCreatedEmail(
                "newpatient@test.com", "Patient Test", "newpatient@test.com", "pwd123");
    }

    @Test
    void createPatientAccount_nomVide_lanceException() {
        PatientAccountRequest request = new PatientAccountRequest(
                "  ", "newpatient@test.com", null, null, null, null, null, null, null);

        assertThrows(PersonnelleException.class, () -> service.CreatePatientAccount(request));
    }

    @Test
    void createPatientAccount_emailInvalide_lanceException() {
        PatientAccountRequest request = new PatientAccountRequest(
                "Patient", "pas-un-email", null, null, null, null, null, null, null);

        assertThrows(PersonnelleException.class, () -> service.CreatePatientAccount(request));
    }

    @Test
    void createPatientAccount_emailDejaUtilise_lanceException() {
        PatientAccountRequest request = new PatientAccountRequest(
                "Patient", "patient@test.com", null, null, null, null, null, null, null);
        when(userRepository.findByEmailAndDeletedAtIsNull("patient@test.com")).thenReturn(mock(User.class));

        assertThrows(AccountExisteException.class, () -> service.CreatePatientAccount(request));
    }

    @Test
    void rechercherPatients_termeTropCourt_retourneVide() {
        assertTrue(service.rechercherPatients("a").isEmpty());
        assertTrue(service.rechercherPatients(null).isEmpty());
    }

    @Test
    void rechercherPatients_retourneLesPatientsTrouves() {
        when(patientRepository.rechercherParNomOuEmail(eq("jean"), any(PageRequest.class)))
                .thenReturn(List.of(mock(Patient.class)));

        assertEquals(1, service.rechercherPatients("  jean  ").size());
    }

    @Test
    void uploadPhoto_stockeLaPhotoEtRetourneLeProfil() throws IOException {
        Patient patient = mock(Patient.class);
        stubPatientConnecte(patient);
        MultipartFile file = new MockMultipartFile("file", "photo.png", "image/png", "data".getBytes());
        when(fileStorageService.storeProfilePhoto(file)).thenReturn("photo.png");
        when(fileStorageService.getUrlFor("photo.png")).thenReturn("/uploads/photo.png");

        PatientResponse result = service.uploadPhoto(userDetails, file);

        assertNotNull(result);
        verify(patient).setPhotoUrl("/uploads/photo.png");
        verify(patientRepository).save(patient);
    }

    @Test
    void deletePhoto_effaceLUrlDeLaPhoto() {
        Patient patient = mock(Patient.class);
        stubPatientConnecte(patient);

        PatientResponse result = service.deletePhoto(userDetails);

        assertNotNull(result);
        verify(patient).setPhotoUrl(null);
        verify(patientRepository).save(patient);
    }
}
