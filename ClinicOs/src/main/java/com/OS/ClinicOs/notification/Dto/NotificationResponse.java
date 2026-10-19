package com.OS.ClinicOs.notification.Dto;

import com.OS.ClinicOs.notification.Entity.Enum.StatusNotification;
import com.OS.ClinicOs.notification.Entity.Enum.TypeCanal;
import com.OS.ClinicOs.notification.Entity.Enum.TypeNotification;

import java.time.LocalDateTime;
import java.util.UUID;

public record NotificationResponse(
        Long id,
        TypeNotification type,
        String titre,
        String message,
        Boolean lu,
        LocalDateTime dateEnvoi,
        LocalDateTime dateLecture,
        TypeCanal canal,
        StatusNotification status,
        UUID destinataireId,
        String destinataireNom,
        UUID cabinetId
) {
}