package com.OS.ClinicOs.admin.dto;

import com.OS.ClinicOs.user.Entity.Enum.Role;

import java.util.List;

public record AdminUsersStatsResponse(
        long total,
        long actifs,
        long inactifs,
        List<RoleCount> parRole
) {

    public record RoleCount(
            Role role,
            long nombre
    ) {
    }
}
