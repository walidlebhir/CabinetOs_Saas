package com.OS.ClinicOs.admin.dto;

import com.OS.ClinicOs.user.Entity.Enum.Role;

import java.time.LocalDateTime;
import java.util.UUID;

public record AdminUserResponse(
        UUID id,
        String name,
        String email,
        Role role,
        Boolean isActive,
        UUID profilId,
        String profilType,
        String cabinetNom,
        LocalDateTime createdAt
) {
}
