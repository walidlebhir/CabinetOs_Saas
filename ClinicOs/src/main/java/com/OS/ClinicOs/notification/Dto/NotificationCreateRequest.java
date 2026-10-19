package com.OS.ClinicOs.notification.Dto;

public record NotificationCreateRequest(
        String titre,
        String message
) {
}