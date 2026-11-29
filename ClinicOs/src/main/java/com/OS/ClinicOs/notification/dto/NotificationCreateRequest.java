package com.OS.ClinicOs.notification.dto;

public record NotificationCreateRequest(
        String titre,
        String message
) {
}