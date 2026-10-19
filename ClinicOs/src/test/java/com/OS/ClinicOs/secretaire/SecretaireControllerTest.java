package com.OS.ClinicOs.secretaire;

import com.OS.ClinicOs.Security.CurrentSecretaireProvider;
import com.OS.ClinicOs.cabinet.Entity.Cabinet;
import com.OS.ClinicOs.medecin.Dto.MedecinResponse;
import com.OS.ClinicOs.medecin.Entity.Medecin;
import com.OS.ClinicOs.medecin.Repository.MedecinRepository;
import com.OS.ClinicOs.medecin.Services.Interface.MedecinService;
import com.OS.ClinicOs.patient.Dto.PatientResponse;
import com.OS.ClinicOs.patient.Services.PatientService;
import com.OS.ClinicOs.secretaire.Api.SecratireAdminController;
import com.OS.ClinicOs.secretaire.Api.SecretaireController;
import com.OS.ClinicOs.secretaire.Api.SecretaireMedecinController;
import com.OS.ClinicOs.secretaire.Api.SecretairePatientController;
import com.OS.ClinicOs.secretaire.Dto.AcountRequest;
import com.OS.ClinicOs.secretaire.Dto.SecrutaireRequest;
import com.OS.ClinicOs.secretaire.Dto.SecrutaireResponse;
import com.OS.ClinicOs.secretaire.Dto.SecretaireSelfUpdateRequest;
import com.OS.ClinicOs.secretaire.Dto.UpdateSecrutaireRequest;
import com.OS.ClinicOs.secretaire.Entity.Secretaire;
import com.OS.ClinicOs.secretaire.Service.SecrutaireService;
import com.OS.ClinicOs.shared.exception.exception_per.PersonnelleException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.Entity.User;
import com.OS.ClinicOs.user.Services.AcountService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.http.ResponseEntity;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class SecretaireControllerTest {

    @Mock private SecrutaireService secretaireService;
    @Mock private CurrentSecretaireProvider currentSecretaire;
    @Mock private MedecinService medecinService;
    @Mock private MedecinRepository medecinRepository;
    @Mock private AcountService acountService;
    @Mock private PatientService patientService;

    private SecratireAdminController adminController;
    private SecretaireController profilController;
    private SecretaireMedecinController medecinController;
    private SecretairePatientController patientController;
    private Secretaire secretaire;
    private Cabinet cabinet;
    private UUID cabinetId;

    @BeforeEach
    void setUp() {
        adminController = new SecratireAdminController(secretaireService);
        profilController = new SecretaireController(currentSecretaire, secretaireService);
        medecinController = new SecretaireMedecinController(
                currentSecretaire, medecinService, medecinRepository, acountService);
        patientController = new SecretairePatientController(patientService);
        cabinetId = UUID.randomUUID();
        Cabinet cabinet = mock(Cabinet.class);
        this.cabinet = cabinet;
        when(cabinet.getId()).thenReturn(cabinetId);
        secretaire = mock(Secretaire.class);
        when(secretaire.getCabinet()).thenReturn(cabinet);
        when(currentSecretaire.getCurrentSecretaire()).thenReturn(secretaire);
    }

    @Test
    void createSecretaire_delegueAuService() {
        SecrutaireRequest request = new SecrutaireRequest(
                "Alaoui", "Nadia", "0600000000", "Rabat", LocalDateTime.now(), cabinetId);
        SecrutaireResponse response = mock(SecrutaireResponse.class);
        when(secretaireService.CreateNewSecrutaire(request)).thenReturn(response);

        assertSame(response, adminController.CreateSecretaire(request));
        verify(secretaireService).CreateNewSecrutaire(request);
    }

    @Test
    void getSecretaireById_delegueAuService() {
        UUID id = UUID.randomUUID();
        SecrutaireResponse response = mock(SecrutaireResponse.class);
        when(secretaireService.GetSecretaireById(id)).thenReturn(response);

        assertSame(response, adminController.GetSecretaireById(id));
    }

    @Test
    void getAllSecretaires_delegueAuService() {
        List<SecrutaireResponse> response = List.of();
        when(secretaireService.GetAllSecretaires()).thenReturn(response);

        assertSame(response, adminController.GetAllSecretaires());
    }

    @Test
    void getSecretairesByCabinet_delegueAuService() {
        List<SecrutaireResponse> response = List.of();
        when(secretaireService.GetSecretairesByCabinet(cabinetId)).thenReturn(response);

        assertSame(response, adminController.GetSecretairesByCabinet(cabinetId));
    }

    @Test
    void searchByNom_delegueAuService() {
        List<SecrutaireResponse> response = List.of();
        when(secretaireService.SearchByNom("ala")).thenReturn(response);

        assertSame(response, adminController.SearchByNom("ala"));
    }

    @Test
    void searchByPrenom_delegueAuService() {
        List<SecrutaireResponse> response = List.of();
        when(secretaireService.SearchByPrenom("nad")).thenReturn(response);

        assertSame(response, adminController.SearchByPrenom("nad"));
    }

    @Test
    void searchByNomAndPrenom_delegueAuService() {
        List<SecrutaireResponse> response = List.of();
        when(secretaireService.SearchByNomAndPrenom("ala", "nad")).thenReturn(response);

        assertSame(response, adminController.SearchByNomAndPrenom("ala", "nad"));
    }

    @Test
    void updateSecretaire_delegueAuService() {
        UpdateSecrutaireRequest request = new UpdateSecrutaireRequest(
                UUID.randomUUID(), "Alaoui", null, null, null, null, null);
        SecrutaireResponse response = mock(SecrutaireResponse.class);
        when(secretaireService.UpdateSecretaire(request)).thenReturn(response);

        assertSame(response, adminController.UpdateSecretaire(request));
    }

    @Test
    void deleteSecretaire_delegueAuService() {
        UUID id = UUID.randomUUID();
        ResponseEntity<String> response = ResponseEntity.ok("supprime");
        when(secretaireService.DeleteSecretaire(id)).thenReturn(response);

        assertSame(response, adminController.DeleteSecretaire(id));
    }

    @Test
    void restoreSecretaire_delegueAuService() {
        UUID id = UUID.randomUUID();
        ResponseEntity<String> response = ResponseEntity.ok("restaure");
        when(secretaireService.RestoreSecretaire(id)).thenReturn(response);

        assertSame(response, adminController.RestoreSecretaire(id));
    }

    @Test
    void createSecretaireAccount_delegueAuService() {
        AcountRequest request = new AcountRequest(UUID.randomUUID(), "sec@test.com");
        ResponseEntity<String> response = ResponseEntity.ok("cree");
        when(secretaireService.CreateAcount(request)).thenReturn(response);

        assertSame(response, adminController.CreateSecretaireAccount(request));
    }

    @Test
    void getMonProfil_delegueAuService() {
        SecrutaireResponse response = mock(SecrutaireResponse.class);
        when(secretaireService.GetMonProfil(secretaire)).thenReturn(response);

        assertSame(response, profilController.GetMonProfil());
    }

    @Test
    void updateMonProfil_delegueAuService() {
        SecretaireSelfUpdateRequest request = new SecretaireSelfUpdateRequest("0600000000", "Rabat");
        SecrutaireResponse response = mock(SecrutaireResponse.class);
        when(secretaireService.UpdateMonProfil(secretaire, request)).thenReturn(response);

        assertSame(response, profilController.UpdateMonProfil(request));
    }

    @Test
    void getMedecinsDeMonCabinet_delegueAuService() {
        List<MedecinResponse> response = List.of(mock(MedecinResponse.class));
        when(medecinService.getALlMedecinByCabinet(cabinetId)).thenReturn(response);

        assertSame(response, medecinController.GetMedecinsDeMonCabinet());
        verify(medecinService).getALlMedecinByCabinet(cabinetId);
    }

    @Test
    void getMedecinsDeMonCabinet_sansCabinet_lanceException() {
        Secretaire sansCabinet = mock(Secretaire.class);
        when(sansCabinet.getCabinet()).thenReturn(null);
        when(currentSecretaire.getCurrentSecretaire()).thenReturn(sansCabinet);

        assertThrows(PersonnelleException.class,
                () -> medecinController.GetMedecinsDeMonCabinet());
    }

    @Test
    void activateMedecinAccount_delegueAuService() {
        UUID medecinId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();
        Medecin medecin = mock(Medecin.class);
        User user = mock(User.class);
        when(user.getId()).thenReturn(userId);
        when(medecin.getCabinet()).thenReturn(cabinet);
        when(medecin.getUser()).thenReturn(user);
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));
        ResponseEntity<String> response = ResponseEntity.ok("active");
        when(acountService.activateAccount(userId)).thenReturn(response);

        assertSame(response, medecinController.ActivateMedecinAccount(medecinId));
        verify(acountService).activateAccount(userId);
    }

    @Test
    void deactivateMedecinAccount_delegueAuService() {
        UUID medecinId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();
        Medecin medecin = mock(Medecin.class);
        User user = mock(User.class);
        when(user.getId()).thenReturn(userId);
        when(medecin.getCabinet()).thenReturn(cabinet);
        when(medecin.getUser()).thenReturn(user);
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));
        ResponseEntity<String> response = ResponseEntity.ok("desactive");
        when(acountService.deactivateAccount(userId)).thenReturn(response);

        assertSame(response, medecinController.DeactivateMedecinAccount(medecinId));
        verify(acountService).deactivateAccount(userId);
    }

    @Test
    void activateMedecinAccount_medecinDUnAutreCabinet_lanceException() {
        UUID medecinId = UUID.randomUUID();
        Medecin medecin = mock(Medecin.class);
        when(medecin.getCabinet()).thenReturn(mock(Cabinet.class));
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));

        assertThrows(PersonnelleException.class,
                () -> medecinController.ActivateMedecinAccount(medecinId));
    }

    @Test
    void activateMedecinAccount_medecinSansCompte_lanceException() {
        UUID medecinId = UUID.randomUUID();
        Medecin medecin = mock(Medecin.class);
        when(medecin.getCabinet()).thenReturn(cabinet);
        when(medecin.getUser()).thenReturn(null);
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.of(medecin));

        assertThrows(PersonnelleException.class,
                () -> medecinController.ActivateMedecinAccount(medecinId));
    }

    @Test
    void activateMedecinAccount_medecinInexistant_lanceException() {
        UUID medecinId = UUID.randomUUID();
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> medecinController.ActivateMedecinAccount(medecinId));
    }

    @Test
    void rechercherPatients_delegueAuService() {
        List<PatientResponse> response = List.of(mock(PatientResponse.class));
        when(patientService.rechercherPatients("ali")).thenReturn(response);

        assertSame(response, patientController.rechercherPatients("ali"));
        verify(patientService).rechercherPatients("ali");
    }
}
