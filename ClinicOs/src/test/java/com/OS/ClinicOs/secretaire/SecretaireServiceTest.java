package com.OS.ClinicOs.secretaire;

import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.cabinet.repository.CabinetRepository;
import com.OS.ClinicOs.notification.services.NotificationService;
import com.OS.ClinicOs.secretaire.dto.AcountRequest;
import com.OS.ClinicOs.secretaire.dto.SecrutaireRequest;
import com.OS.ClinicOs.secretaire.dto.SecrutaireResponse;
import com.OS.ClinicOs.secretaire.dto.SecretaireSelfUpdateRequest;
import com.OS.ClinicOs.secretaire.dto.UpdateSecrutaireRequest;
import com.OS.ClinicOs.secretaire.entity.Secretaire;
import com.OS.ClinicOs.secretaire.repository.SecretaireRepository;
import com.OS.ClinicOs.secretaire.service.SecrutaireService;
import com.OS.ClinicOs.shared.exception.exception_per.AccountExisteException;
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
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class SecretaireServiceTest {

    @Mock private SecretaireRepository secretaireRepository;
    @Mock private UserRepository userRepository;
    @Mock private CabinetRepository cabinetRepository;
    @Mock private PasswordGenerator passwordGenerator;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private NotificationService notificationService;

    private SecrutaireService service;
    private UUID cabinetId;
    private UUID secretaireId;

    @BeforeEach
    void setUp() {
        service = new SecrutaireService(
                secretaireRepository,
                userRepository,
                cabinetRepository,
                passwordEncoder,
                passwordGenerator,
                notificationService
        );
        cabinetId = UUID.randomUUID();
        secretaireId = UUID.randomUUID();
    }

    private Secretaire secretaire() {
        Secretaire secretaire = mock(Secretaire.class);
        when(secretaire.getId()).thenReturn(secretaireId);
        when(secretaire.getNom()).thenReturn("Alaoui");
        when(secretaire.getPrenom()).thenReturn("Nadia");
        when(secretaire.getTeliphone()).thenReturn("0600000000");
        when(secretaire.getAdresse()).thenReturn("Rabat");
        return secretaire;
    }

    @Test
    void createNewSecrutaire_creeLaSecretaire() {
        Cabinet cabinet = mock(Cabinet.class);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));

        SecrutaireResponse result = service.CreateNewSecrutaire(new SecrutaireRequest(
                "Alaoui", "Nadia", "0600000000", "Rabat",
                LocalDateTime.now().minusYears(1), cabinetId));

        assertEquals("Alaoui", result.nom());
        assertEquals("Nadia", result.prenom());
        verify(secretaireRepository).save(any(Secretaire.class));
    }

    @Test
    void createNewSecrutaire_cabinetInexistant_lanceException() {
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class, () -> service.CreateNewSecrutaire(
                new SecrutaireRequest("Alaoui", "Nadia", "0600000000", "Rabat", null, cabinetId)));
    }

    @Test
    void createAcount_creeLeCompteEtNotifie() {
        Secretaire secretaire = secretaire();
        Cabinet cabinet = mock(Cabinet.class);
        when(secretaire.getCabinet()).thenReturn(cabinet);
        when(secretaireRepository.findById(secretaireId)).thenReturn(Optional.of(secretaire));
        when(userRepository.findByEmailAndDeletedAtIsNull("sec@test.com")).thenReturn(null);
        when(passwordGenerator.generateRandomPassword()).thenReturn("pwd123");
        when(passwordEncoder.encode("pwd123")).thenReturn("encoded");

        ResponseEntity<String> result = service.CreateAcount(
                new AcountRequest(secretaireId, "sec@test.com"));

        assertEquals(HttpStatus.CREATED, result.getStatusCode());
        verify(userRepository).save(any(User.class));
        verify(secretaireRepository).save(secretaire);
        verify(notificationService).createForRecipient(any(), any(), any(), anyString(), anyString());
    }

    @Test
    void createAcount_emailDejaUtilise_lanceException() {
        Secretaire secretaire = secretaire();
        when(secretaireRepository.findById(secretaireId)).thenReturn(Optional.of(secretaire));
        when(userRepository.findByEmailAndDeletedAtIsNull("sec@test.com")).thenReturn(mock(User.class));

        assertThrows(AccountExisteException.class,
                () -> service.CreateAcount(new AcountRequest(secretaireId, "sec@test.com")));
    }

    @Test
    void createAcount_secretaireInexistante_lanceException() {
        when(secretaireRepository.findById(secretaireId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> service.CreateAcount(new AcountRequest(secretaireId, "sec@test.com")));
    }

    @Test
    void getSecretaireById_retourneLaSecretaire() {
        Secretaire secretaire = secretaire();
        User user = mock(User.class);
        when(user.getEmail()).thenReturn("sec@test.com");
        when(secretaire.getUser()).thenReturn(user);
        when(secretaireRepository.findById(secretaireId)).thenReturn(Optional.of(secretaire));

        assertEquals("sec@test.com", service.GetSecretaireById(secretaireId).email());
    }

    @Test
    void getSecretaireById_inexistante_lanceException() {
        when(secretaireRepository.findById(secretaireId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> service.GetSecretaireById(secretaireId));
    }

    @Test
    void getMonProfil_retourneLeProfil() {
        Secretaire secretaire = secretaire();

        assertEquals("Alaoui", service.GetMonProfil(secretaire).nom());
    }

    @Test
    void updateMonProfil_metAJourLesChamps() {
        Secretaire secretaire = secretaire();

        service.UpdateMonProfil(secretaire,
                new SecretaireSelfUpdateRequest(" 0700000000 ", "  Casa "));

        verify(secretaire).setTeliphone("0700000000");
        verify(secretaire).setAdresse("Casa");
        verify(secretaireRepository).save(secretaire);
    }

    @Test
    void getAllSecretaires_retourneLaListe() {
        Secretaire secretaire = secretaire();
        when(secretaireRepository.findAll()).thenReturn(List.of(secretaire));

        assertEquals(1, service.GetAllSecretaires().size());
    }

    @Test
    void getSecretairesByCabinet_retourneLaListe() {
        Secretaire secretaire = secretaire();
        when(secretaireRepository.findByCabinet_Id(cabinetId))
                .thenReturn(List.of(secretaire));

        assertEquals(1, service.GetSecretairesByCabinet(cabinetId).size());
    }

    @Test
    void searchByNom_retourneLaListe() {
        Secretaire secretaire = secretaire();
        when(secretaireRepository.findByNomContainingIgnoreCase("ala"))
                .thenReturn(List.of(secretaire));

        assertEquals(1, service.SearchByNom("ala").size());
    }

    @Test
    void searchByPrenom_retourneLaListe() {
        Secretaire secretaire = secretaire();
        when(secretaireRepository.findByPrenomContainingIgnoreCase("nad"))
                .thenReturn(List.of(secretaire));

        assertEquals(1, service.SearchByPrenom("nad").size());
    }

    @Test
    void searchByNomAndPrenom_retourneLaListe() {
        Secretaire secretaire = secretaire();
        when(secretaireRepository.findByNomContainingIgnoreCaseAndPrenomContainingIgnoreCase("ala", "nad"))
                .thenReturn(List.of(secretaire));

        assertEquals(1, service.SearchByNomAndPrenom("ala", "nad").size());
    }

    @Test
    void updateSecretaire_metAJourLesChamps() {
        Secretaire secretaire = secretaire();
        Cabinet cabinet = mock(Cabinet.class);
        when(secretaireRepository.findById(secretaireId)).thenReturn(Optional.of(secretaire));
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));
        LocalDateTime embauche = LocalDateTime.now().minusMonths(6);

        service.UpdateSecretaire(new UpdateSecrutaireRequest(
                secretaireId, "Nouveau", "Nom", "0611111111", "Fes", embauche, cabinetId));

        verify(secretaire).setNom("Nouveau");
        verify(secretaire).setPrenom("Nom");
        verify(secretaire).setCabinet(cabinet);
        verify(secretaire).setDateEmbauche(embauche);
        verify(secretaireRepository).save(secretaire);
    }

    @Test
    void updateSecretaire_inexistante_lanceException() {
        when(secretaireRepository.findById(secretaireId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class, () -> service.UpdateSecretaire(
                new UpdateSecrutaireRequest(secretaireId, null, null, null, null, null, null)));
    }

    @Test
    void deleteSecretaire_supprimeLogiquement() {
        Secretaire secretaire = secretaire();
        when(secretaireRepository.findById(secretaireId)).thenReturn(Optional.of(secretaire));

        ResponseEntity<String> result = service.DeleteSecretaire(secretaireId);

        assertEquals("Secretaire supprime avec succes.", result.getBody());
        verify(secretaire).setDeletedAt(any());
        verify(secretaireRepository).save(secretaire);
    }

    @Test
    void restoreSecretaire_restaureLaSecretaire() {
        Secretaire secretaire = secretaire();
        when(secretaireRepository.findById(secretaireId)).thenReturn(Optional.of(secretaire));

        ResponseEntity<String> result = service.RestoreSecretaire(secretaireId);

        assertEquals("Secretaire restaure avec succes.", result.getBody());
        verify(secretaire).setDeletedAt(null);
        verify(secretaireRepository).save(secretaire);
    }

    @Test
    void deleteSecretaire_inexistante_lanceException() {
        when(secretaireRepository.findById(secretaireId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> service.DeleteSecretaire(secretaireId));
    }

    @Test
    void getAllSecretaires_listeVide() {
        when(secretaireRepository.findAll()).thenReturn(List.of());

        assertTrue(service.GetAllSecretaires().isEmpty());
    }
}
