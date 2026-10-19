package com.OS.ClinicOs.notification;

import com.OS.ClinicOs.notification.Dto.NotificationCreateRequest;
import com.OS.ClinicOs.notification.Dto.NotificationResponse;
import com.OS.ClinicOs.notification.api.NotificationController;
import com.OS.ClinicOs.notification.services.NotificationService;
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
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class NotificationControllerTest {

    @Mock private NotificationService notificationService;
    @Mock private UserRepository userRepository;

    private NotificationController controller;
    private UserDetails userDetails;
    private User user;
    private UUID cabinetId;

    @BeforeEach
    void setUp() {
        controller = new NotificationController(notificationService, userRepository);
        userDetails = mock(UserDetails.class);
        when(userDetails.getUsername()).thenReturn("user@test.com");
        user = mock(User.class);
        when(userRepository.findByEmailAndDeletedAtIsNull("user@test.com")).thenReturn(user);
        cabinetId = UUID.randomUUID();
    }

    @Test
    void publier_delegueAuService() {
        NotificationCreateRequest request = new NotificationCreateRequest("Titre", "Message");
        ResponseEntity<String> response = ResponseEntity.ok("ok");
        when(notificationService.publierNotification(request, user, cabinetId)).thenReturn(response);

        assertSame(response, controller.publier(cabinetId, request, userDetails));
        verify(notificationService).publierNotification(request, user, cabinetId);
    }

    @Test
    void toutesLesNotifications_delegueAuService() {
        List<NotificationResponse> response = List.of(mock(NotificationResponse.class));
        when(notificationService.getNotificationsDuCabinet(user, cabinetId)).thenReturn(response);

        assertSame(response, controller.toutesLesNotifications(cabinetId, userDetails));
        verify(notificationService).getNotificationsDuCabinet(user, cabinetId);
    }

    @Test
    void supprimerParAdmin_delegueAuService() {
        when(notificationService.supprimerNotificationDuCabinet(user, 1L, cabinetId))
                .thenReturn("supprimee");

        ResponseEntity<String> result = controller.supprimerParAdmin(1L, cabinetId, userDetails);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertEquals("supprimee", result.getBody());
        verify(notificationService).supprimerNotificationDuCabinet(user, 1L, cabinetId);
    }

    @Test
    void mesNotifications_delegueAuService() {
        List<NotificationResponse> response = List.of(mock(NotificationResponse.class));
        when(notificationService.getMesNotifications(user)).thenReturn(response);

        assertSame(response, controller.mesNotifications(userDetails));
        verify(notificationService).getMesNotifications(user);
    }

    @Test
    void marquerCommeLue_delegueAuService() {
        when(notificationService.marquerCommeLue(user, 1L)).thenReturn("lue");

        ResponseEntity<String> result = controller.marquerCommeLue(1L, userDetails);

        assertEquals("lue", result.getBody());
        verify(notificationService).marquerCommeLue(user, 1L);
    }

    @Test
    void supprimerLaMienne_delegueAuService() {
        when(notificationService.supprimerMaNotification(user, 1L)).thenReturn("supprimee");

        ResponseEntity<String> result = controller.supprimerLaMienne(1L, userDetails);

        assertEquals("supprimee", result.getBody());
        verify(notificationService).supprimerMaNotification(user, 1L);
    }

    @Test
    void getCurrentUser_utilisateurNull_lanceException() {
        assertThrows(RessourceNotFoundException.class, () -> controller.mesNotifications(null));
    }

    @Test
    void getCurrentUser_compteIntrouvable_lanceException() {
        when(userRepository.findByEmailAndDeletedAtIsNull("user@test.com")).thenReturn(null);

        assertThrows(RessourceNotFoundException.class, () -> controller.mesNotifications(userDetails));
    }
}
