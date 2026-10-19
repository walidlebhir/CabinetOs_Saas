package com.OS.ClinicOs.notification.services;

import com.OS.ClinicOs.cabinet.Entity.Cabinet;
import com.OS.ClinicOs.cabinet.Repository.CabinetRepository;
import com.OS.ClinicOs.medecin.Repository.MedecinRepository;
import com.OS.ClinicOs.notification.Dto.NotificationCreateRequest;
import com.OS.ClinicOs.notification.Dto.NotificationResponse;
import com.OS.ClinicOs.notification.Entity.Enum.StatusNotification;
import com.OS.ClinicOs.notification.Entity.Enum.TypeCanal;
import com.OS.ClinicOs.notification.Entity.Enum.TypeNotification;
import com.OS.ClinicOs.notification.Entity.Notification;
import com.OS.ClinicOs.notification.Repository.NotificationRepository;
import com.OS.ClinicOs.secretaire.Repository.SecretaireRepository;
import com.OS.ClinicOs.shared.exception.exception_per.PersonnelleException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.Entity.Enum.Role;
import com.OS.ClinicOs.user.Entity.User;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final CabinetRepository cabinetRepository;
    private final MedecinRepository medecinRepository;
    private final SecretaireRepository secretaireRepository;

    public NotificationService(
            NotificationRepository notificationRepository,
            CabinetRepository cabinetRepository,
            MedecinRepository medecinRepository,
            SecretaireRepository secretaireRepository
    ) {
        this.notificationRepository = notificationRepository;
        this.cabinetRepository = cabinetRepository;
        this.medecinRepository = medecinRepository;
        this.secretaireRepository = secretaireRepository;
    }

    // =====================================================================
    // Creation d'une notification pour un destinataire (auto-systeme)
    // =====================================================================

    @Transactional
    public void createForRecipient(
            User recipient,
            Cabinet cabinet,
            TypeNotification type,
            String titre,
            String message
    ) {
        if (recipient == null) {
            return;
        }
        Notification notification = Notification.builder()
                .user(recipient)
                .cabinet(cabinet)
                .type(type)
                .titre(titre)
                .message(message)
                .lu(false)
                .dateEnvoi(LocalDateTime.now())
                .canal(TypeCanal.IN_APP)
                .status(StatusNotification.ENVOYEE)
                .build();
        notificationRepository.save(notification);
    }

    // =====================================================================
    // Publication par l'admin du cabinet (une seule notification, visible par tout le cabinet)
    // =====================================================================

    @Transactional
    public ResponseEntity<String> publierNotification(
            NotificationCreateRequest request,
            User admin,
            UUID cabinetId
    ) {
        Cabinet cabinet = validerCabinetAdmin(admin, cabinetId);

        if (request == null || request.titre() == null || request.titre().isBlank()
                || request.message() == null || request.message().isBlank()) {
            throw new PersonnelleException("Le titre et le message de la notification sont obligatoires.");
        }

        Notification notification = Notification.builder()
                .user(null)
                .cabinet(cabinet)
                .type(TypeNotification.PUBLICATION)
                .titre(request.titre().trim())
                .message(request.message().trim())
                .lu(false)
                .dateEnvoi(LocalDateTime.now())
                .canal(TypeCanal.IN_APP)
                .status(StatusNotification.ENVOYEE)
                .build();
        notificationRepository.save(notification);

        return ResponseEntity.ok()
                .body("Notification publiee et envoyee a tout le cabinet.");
    }

    // =====================================================================
    // Lecture : toutes les notifications du cabinet (admin)
    // =====================================================================

    @Transactional(readOnly = true)
    public List<NotificationResponse> getNotificationsDuCabinet(User admin, UUID cabinetId) {
        validerCabinetAdmin(admin, cabinetId);
        return notificationRepository.findByCabinetIdOrderByDateEnvoiDesc(cabinetId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // =====================================================================
    // Lecture : notifications du destinataire connecte (medecin / secretaire)
    // =====================================================================

    @Transactional(readOnly = true)
    public List<NotificationResponse> getMesNotifications(User user) {
        Map<Long, Notification> merged = new LinkedHashMap<>();

        notificationRepository.findByUserIdOrderByDateEnvoiDesc(user.getId())
                .forEach(n -> merged.put(n.getId(), n));

        UUID cabinetId = cabinetDe(user);
        if (cabinetId != null) {
            notificationRepository
                    .findByCabinetIdAndTypeOrderByDateEnvoiDesc(cabinetId, TypeNotification.PUBLICATION)
                    .forEach(n -> merged.putIfAbsent(n.getId(), n));
        }

        return merged.values().stream()
                .sorted(Comparator.comparing((Notification n) -> n.getDateEnvoi() == null
                        ? LocalDateTime.MIN : n.getDateEnvoi()).reversed())
                .map(this::toResponse)
                .toList();
    }

    // =====================================================================
    // Marquage comme lue (destinataire)
    // =====================================================================

    @Transactional
    public String marquerCommeLue(User user, Long id) {
        Notification notification = notificationAppartenantA(user, id);
        notification.setLu(true);
        notification.setDateLecture(LocalDateTime.now());
        notificationRepository.save(notification);
        return "Notification marquee comme lue.";
    }

    // =====================================================================
    // Suppression par le destinataire
    // =====================================================================

    @Transactional
    public String supprimerMaNotification(User user, Long id) {
        Notification notification = notificationPersonnelleA(user, id);
        softDelete(notification);
        return "Notification supprimee.";
    }

    // =====================================================================
    // Suppression par l'admin du cabinet
    // =====================================================================

    @Transactional
    public String supprimerNotificationDuCabinet(User admin, Long id, UUID cabinetId) {
        Cabinet cabinet = validerCabinetAdmin(admin, cabinetId);
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Notification introuvable avec l'id : " + id
                ));
        if (notification.getCabinet() == null
                || !notification.getCabinet().getId().equals(cabinet.getId())) {
            throw new PersonnelleException("Cette notification ne fait pas partie de votre cabinet.");
        }
        softDelete(notification);
        return "Notification supprimee.";
    }

    // =====================================================================
    // Helpers
    // =====================================================================

    private Cabinet validerCabinetAdmin(User admin, UUID cabinetId) {
        Cabinet cabinet = cabinetRepository.findById(cabinetId)
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Cabinet introuvable avec l'id : " + cabinetId
                ));
        if (cabinet.getAdmin() == null
                || (admin == null || !cabinet.getAdmin().getId().equals(admin.getId()))) {
            throw new PersonnelleException("Ce cabinet ne vous appartient pas.");
        }
        return cabinet;
    }

    private Notification notificationAppartenantA(User user, Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Notification introuvable avec l'id : " + id
                ));
        if (notification.getUser() != null) {
            if (user == null || !notification.getUser().getId().equals(user.getId())) {
                throw new PersonnelleException("Cette notification ne vous appartient pas.");
            }
            return notification;
        }
        if (!publicationDeMonCabinet(user, notification)) {
            throw new PersonnelleException("Cette notification ne vous appartient pas.");
        }
        return notification;
    }

    private Notification notificationPersonnelleA(User user, Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Notification introuvable avec l'id : " + id
                ));
        if (notification.getUser() == null
                || (user == null || !notification.getUser().getId().equals(user.getId()))) {
            throw new PersonnelleException("Cette notification ne vous appartient pas.");
        }
        return notification;
    }

    private boolean publicationDeMonCabinet(User user, Notification notification) {
        if (user == null
                || !TypeNotification.PUBLICATION.equals(notification.getType())
                || notification.getCabinet() == null) {
            return false;
        }
        UUID cabinetId = cabinetDe(user);
        return cabinetId != null && notification.getCabinet().getId().equals(cabinetId);
    }

    private UUID cabinetDe(User user) {
        if (user == null || user.getRole() == null || user.getEmail() == null) {
            return null;
        }
        if (Role.MEDECIN.equals(user.getRole())) {
            return medecinRepository.findByUser_Email(user.getEmail())
                    .filter(m -> m.getCabinet() != null)
                    .map(m -> m.getCabinet().getId())
                    .orElse(null);
        }
        if (Role.SECRETAIRE.equals(user.getRole())) {
            return secretaireRepository.findByUser_Email(user.getEmail())
                    .filter(s -> s.getCabinet() != null)
                    .map(s -> s.getCabinet().getId())
                    .orElse(null);
        }
        return null;
    }

    private void softDelete(Notification notification) {
        notification.setDeletedAt(LocalDateTime.now());
        notificationRepository.save(notification);
    }

    private NotificationResponse toResponse(Notification notification) {
        User destinataire = notification.getUser();
        return new NotificationResponse(
                notification.getId(),
                notification.getType(),
                notification.getTitre(),
                notification.getMessage(),
                notification.getLu(),
                notification.getDateEnvoi(),
                notification.getDateLecture(),
                notification.getCanal(),
                notification.getStatus(),
                destinataire != null ? destinataire.getId() : null,
                destinataire != null ? destinataire.getName() : null,
                notification.getCabinet() != null ? notification.getCabinet().getId() : null
        );
    }
}