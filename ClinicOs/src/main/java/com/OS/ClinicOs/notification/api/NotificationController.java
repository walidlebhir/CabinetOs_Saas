package com.OS.ClinicOs.notification.api;

import com.OS.ClinicOs.notification.Dto.NotificationCreateRequest;
import com.OS.ClinicOs.notification.Dto.NotificationResponse;
import com.OS.ClinicOs.notification.services.NotificationService;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.Entity.User;
import com.OS.ClinicOs.user.Repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/notification")
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    public NotificationController(
            NotificationService notificationService,
            UserRepository userRepository
    ) {
        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }

    // =====================================================================
    // Admin cabinet : publier une notification a toute l'equipe
    // =====================================================================

    @PostMapping("/admin/publish")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> publier(
            @RequestParam UUID cabinetId,
            @RequestBody NotificationCreateRequest request,
            @AuthenticationPrincipal UserDetails userdetail
    ) {
        return notificationService.publierNotification(request, getCurrentUser(userdetail), cabinetId);
    }

    // =====================================================================
    // Admin cabinet : toutes les notifications du cabinet
    // =====================================================================

    @GetMapping("/admin/all")
    @PreAuthorize("hasRole('ADMIN')")
    public List<NotificationResponse> toutesLesNotifications(
            @RequestParam UUID cabinetId,
            @AuthenticationPrincipal UserDetails userdetail
    ) {
        return notificationService.getNotificationsDuCabinet(getCurrentUser(userdetail), cabinetId);
    }

    // =====================================================================
    // Admin cabinet : supprimer une notification du cabinet
    // =====================================================================

    @DeleteMapping("/admin/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> supprimerParAdmin(
            @PathVariable Long id,
            @RequestParam UUID cabinetId,
            @AuthenticationPrincipal UserDetails userdetail
    ) {
        String message = notificationService.supprimerNotificationDuCabinet(
                getCurrentUser(userdetail), id, cabinetId
        );
        return ResponseEntity.ok(message);
    }

    // =====================================================================
    // Mes notifications (medecin / secretaire / patient)
    // =====================================================================

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('MEDECIN', 'SECRETAIRE', 'PATIENT')")
    public List<NotificationResponse> mesNotifications(
            @AuthenticationPrincipal UserDetails userdetail
    ) {
        return notificationService.getMesNotifications(getCurrentUser(userdetail));
    }

    @PatchMapping("/me/{id}/lu")
    @PreAuthorize("hasAnyRole('MEDECIN', 'SECRETAIRE', 'PATIENT')")
    public ResponseEntity<String> marquerCommeLue(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userdetail
    ) {
        String message = notificationService.marquerCommeLue(getCurrentUser(userdetail), id);
        return ResponseEntity.ok(message);
    }

    @DeleteMapping("/me/{id}")
    @PreAuthorize("hasAnyRole('MEDECIN', 'SECRETAIRE', 'PATIENT')")
    public ResponseEntity<String> supprimerLaMienne(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userdetail
    ) {
        String message = notificationService.supprimerMaNotification(getCurrentUser(userdetail), id);
        return ResponseEntity.ok(message);
    }

    private User getCurrentUser(UserDetails userConect) {
        if (userConect == null) {
            throw new RessourceNotFoundException("Utilisateur introuvable");
        }
        User user = userRepository.findByEmailAndDeletedAtIsNull(userConect.getUsername());
        if (user == null) {
            throw new RessourceNotFoundException(
                    "Utilisateur introuvable : " + userConect.getUsername()
            );
        }
        return user;
    }
}