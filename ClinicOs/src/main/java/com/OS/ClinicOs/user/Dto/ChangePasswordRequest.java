package com.OS.ClinicOs.user.Dto;

public record ChangePasswordRequest(
        String currentPassword,
        String newPassword
) {
}
