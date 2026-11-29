package com.OS.ClinicOs.user.dto;

public record ChangePasswordRequest(
        String currentPassword,
        String newPassword
) {
}
