package com.OS.ClinicOs.notification;

import com.OS.ClinicOs.cabinet.Entity.Cabinet;
import com.OS.ClinicOs.cabinet.Repository.CabinetRepository;
import com.OS.ClinicOs.medecin.Entity.Medecin;
import com.OS.ClinicOs.medecin.Repository.MedecinRepository;
import com.OS.ClinicOs.notification.Dto.NotificationCreateRequest;
import com.OS.ClinicOs.notification.Dto.NotificationResponse;
import com.OS.ClinicOs.notification.Entity.Enum.TypeNotification;
import com.OS.ClinicOs.notification.Entity.Notification;
import com.OS.ClinicOs.notification.Repository.NotificationRepository;
import com.OS.ClinicOs.notification.services.NotificationService;
import com.OS.ClinicOs.secretaire.Repository.SecretaireRepository;
import com.OS.ClinicOs.shared.exception.exception_per.PersonnelleException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.Entity.User;
import com.OS.ClinicOs.user.Entity.Enum.Role;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class NotificationServiceTest {

    @Mock private NotificationRepository notificationRepository;
    @Mock private CabinetRepository cabinetRepository;
    @Mock private MedecinRepository medecinRepository;
    @Mock private SecretaireRepository secretaireRepository;

    private NotificationService service;
    private UUID cabinetId;
    private UUID userId;

    @BeforeEach
    void setUp() {
        service = new NotificationService(
                notificationRepository,
                cabinetRepository,
                medecinRepository,
                secretaireRepository
        );
        cabinetId = UUID.randomUUID();
        userId = UUID.randomUUID();
    }

    private User user(Role role) {
        User user = mock(User.class);
        when(user.getRole()).thenReturn(role);
        when(user.getEmail()).thenReturn("user@test.com");
        when(user.getId()).thenReturn(userId);
        return user;
    }

    private Cabinet cabinetAdminDe(UUID adminId) {
        Cabinet cabinet = mock(Cabinet.class);
        when(cabinet.getId()).thenReturn(cabinetId);
        User admin = mock(User.class);
        when(admin.getId()).thenReturn(adminId);
        when(cabinet.getAdmin()).thenReturn(admin);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));
        return cabinet;
    }

    @Test
    void createForRecipient_destinataireNull_neFaitRien() {
        service.createForRecipient(null, null, TypeNotification.RDV_CREE, "titre", "message");

        verify(notificationRepository, never()).save(any());
    }

    @Test
    void createForRecipient_sauvegardeLaNotification() {
        service.createForRecipient(mock(User.class), mock(Cabinet.class),
                TypeNotification.COMPTE_CREE, "titre", "message");

        verify(notificationRepository).save(any(Notification.class));
    }

    @Test
    void publierNotification_publieEtRetourne200() {
        UUID adminId = UUID.randomUUID();
        User admin = user(Role.ADMIN);
        when(admin.getId()).thenReturn(adminId);
        cabinetAdminDe(adminId);

        ResponseEntity<String> result = service.publierNotification(
                new NotificationCreateRequest("Titre", "Message"), admin, cabinetId);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertEquals("Notification publiee et envoyee a tout le cabinet.", result.getBody());
        verify(notificationRepository).save(any(Notification.class));
    }

    @Test
    void publierNotification_titreVide_lanceException() {
        UUID adminId = UUID.randomUUID();
        User admin = user(Role.ADMIN);
        when(admin.getId()).thenReturn(adminId);
        cabinetAdminDe(adminId);

        assertThrows(PersonnelleException.class, () -> service.publierNotification(
                new NotificationCreateRequest("  ", "Message"), admin, cabinetId));
    }

    @Test
    void publierNotification_nonProprietaire_lanceException() {
        User admin = user(Role.ADMIN);
        cabinetAdminDe(UUID.randomUUID());

        assertThrows(PersonnelleException.class, () -> service.publierNotification(
                new NotificationCreateRequest("Titre", "Message"), admin, cabinetId));
    }

    @Test
    void getNotificationsDuCabinet_retourneLaListe() {
        UUID adminId = UUID.randomUUID();
        User admin = user(Role.ADMIN);
        when(admin.getId()).thenReturn(adminId);
        cabinetAdminDe(adminId);
        Notification notification = mock(Notification.class);
        when(notification.getId()).thenReturn(1L);
        when(notificationRepository.findByCabinetIdOrderByDateEnvoiDesc(cabinetId))
                .thenReturn(List.of(notification));

        List<NotificationResponse> result = service.getNotificationsDuCabinet(admin, cabinetId);

        assertEquals(1, result.size());
        assertEquals(1L, result.get(0).id());
    }

    @Test
    void getMesNotifications_medecin_fusionneSesNotificationsEtLesPublications() {
        User medecinUser = user(Role.MEDECIN);
        Notification personnelle = mock(Notification.class);
        when(personnelle.getId()).thenReturn(1L);
        when(personnelle.getDateEnvoi()).thenReturn(LocalDateTime.now());
        when(notificationRepository.findByUserIdOrderByDateEnvoiDesc(userId))
                .thenReturn(List.of(personnelle));
        Medecin medecin = mock(Medecin.class);
        Cabinet cabinet = mock(Cabinet.class);
        when(cabinet.getId()).thenReturn(cabinetId);
        when(medecin.getCabinet()).thenReturn(cabinet);
        when(medecinRepository.findByUser_Email("user@test.com")).thenReturn(Optional.of(medecin));

        Notification publication = mock(Notification.class);
        when(publication.getId()).thenReturn(2L);
        when(notificationRepository.findByCabinetIdAndTypeOrderByDateEnvoiDesc(
                cabinetId, TypeNotification.PUBLICATION)).thenReturn(List.of(publication));

        List<NotificationResponse> result = service.getMesNotifications(medecinUser);

        assertEquals(2, result.size());
    }

    @Test
    void marquerCommeLue_marqueLaNotificationDuDestinataire() {
        User user = user(Role.MEDECIN);
        Notification notification = mock(Notification.class);
        User destinataire = mock(User.class);
        when(destinataire.getId()).thenReturn(userId);
        when(notification.getUser()).thenReturn(destinataire);
        when(notificationRepository.findById(1L)).thenReturn(Optional.of(notification));

        String result = service.marquerCommeLue(user, 1L);

        assertEquals("Notification marquee comme lue.", result);
        verify(notification).setLu(true);
        verify(notification).setDateLecture(any());
        verify(notificationRepository).save(notification);
    }

    @Test
    void marquerCommeLue_autreDestinataire_lanceException() {
        User user = user(Role.MEDECIN);
        Notification notification = mock(Notification.class);
        User destinataire = mock(User.class);
        when(destinataire.getId()).thenReturn(UUID.randomUUID());
        when(notification.getUser()).thenReturn(destinataire);
        when(notificationRepository.findById(1L)).thenReturn(Optional.of(notification));

        assertThrows(PersonnelleException.class, () -> service.marquerCommeLue(user, 1L));
        verify(notificationRepository, never()).save(any());
    }

    @Test
    void marquerCommeLue_notificationInexistante_lanceException() {
        when(notificationRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> service.marquerCommeLue(user(Role.MEDECIN), 99L));
    }

    @Test
    void supprimerMaNotification_supprimeLaNotificationPersonnelle() {
        User user = user(Role.MEDECIN);
        Notification notification = mock(Notification.class);
        User destinataire = mock(User.class);
        when(destinataire.getId()).thenReturn(userId);
        when(notification.getUser()).thenReturn(destinataire);
        when(notificationRepository.findById(1L)).thenReturn(Optional.of(notification));

        assertEquals("Notification supprimee.", service.supprimerMaNotification(user, 1L));
        verify(notification).setDeletedAt(any());
        verify(notificationRepository).save(notification);
    }

    @Test
    void supprimerMaNotification_publicationImpossible_lanceException() {
        User user = user(Role.MEDECIN);
        Notification publication = mock(Notification.class);
        when(publication.getUser()).thenReturn(null);
        when(publication.getType()).thenReturn(TypeNotification.PUBLICATION);
        when(notificationRepository.findById(1L)).thenReturn(Optional.of(publication));

        assertThrows(PersonnelleException.class,
                () -> service.supprimerMaNotification(user, 1L));
    }

    @Test
    void supprimerNotificationDuCabinet_supprimeSiMemeCabinet() {
        UUID adminId = UUID.randomUUID();
        User admin = user(Role.ADMIN);
        when(admin.getId()).thenReturn(adminId);
        Cabinet cabinet = cabinetAdminDe(adminId);
        Notification notification = mock(Notification.class);
        when(notification.getCabinet()).thenReturn(cabinet);
        when(notificationRepository.findById(1L)).thenReturn(Optional.of(notification));

        assertEquals("Notification supprimee.",
                service.supprimerNotificationDuCabinet(admin, 1L, cabinetId));
        verify(notificationRepository).save(notification);
    }

    @Test
    void supprimerNotificationDuCabinet_autreCabinet_lanceException() {
        UUID adminId = UUID.randomUUID();
        User admin = user(Role.ADMIN);
        when(admin.getId()).thenReturn(adminId);
        cabinetAdminDe(adminId);
        Cabinet autreCabinet = mock(Cabinet.class);
        when(autreCabinet.getId()).thenReturn(UUID.randomUUID());
        Notification notification = mock(Notification.class);
        when(notification.getCabinet()).thenReturn(autreCabinet);
        when(notificationRepository.findById(1L)).thenReturn(Optional.of(notification));

        assertThrows(PersonnelleException.class,
                () -> service.supprimerNotificationDuCabinet(admin, 1L, cabinetId));
    }

    @Test
    void publierNotification_cabinetInexistant_lanceException() {
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class, () -> service.publierNotification(
                new NotificationCreateRequest("Titre", "Message"), user(Role.ADMIN), cabinetId));
    }

    @Test
    void getMesNotifications_patient_sansCabinet() {
        User patient = user(Role.PATIENT);
        when(notificationRepository.findByUserIdOrderByDateEnvoiDesc(userId)).thenReturn(List.of());

        assertTrue(service.getMesNotifications(patient).isEmpty());
    }
}
