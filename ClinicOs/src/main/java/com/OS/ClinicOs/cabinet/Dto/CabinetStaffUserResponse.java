package com.OS.ClinicOs.cabinet.Dto;

import com.OS.ClinicOs.user.Entity.Enum.Role;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Un compte rattaché au cabinet et visible depuis son espace admin.
 *
 * Le personnel se compose de l'admin du cabinet et des profils medecin et
 * secretaire qui y sont affectes. Les patients sont volontairement absents :
 * le modele ne porte aucune relation entre Patient et Cabinet, donc aucun
 * rattachement fiable ne peut etre produit sans migration du schema.
 */
public record CabinetStaffUserResponse(
        UUID id,
        String name,
        String email,
        Role role,
        Boolean isActive,
        UUID profilId,
        String profilType,
        String specialite,
        String telephone,
        String photoUrl,
        LocalDateTime createdAt
) {
}
