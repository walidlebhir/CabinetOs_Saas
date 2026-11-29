package com.OS.ClinicOs.notification.dto;

import com.OS.ClinicOs.notification.entity.Enum.StatusNotification;
import com.OS.ClinicOs.notification.entity.Enum.TypeCanal;
import com.OS.ClinicOs.notification.entity.Enum.TypeNotification;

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