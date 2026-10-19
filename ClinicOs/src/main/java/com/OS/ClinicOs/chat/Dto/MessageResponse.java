package com.OS.ClinicOs.chat.Dto;

import com.OS.ClinicOs.user.Entity.Enum.Role;

import java.time.LocalDateTime;
import java.util.UUID;

// message renvoye a l'interface (l'email permet au front de determiner "mes" messages)
public record MessageResponse(
        UUID id,
        UUID conversationId,
        UUID expediteurId,
        String emailExpediteur,
        String nomExpediteur,
        Role roleExpediteur,
        String contenu,
        LocalDateTime envoyeAt
) {
}
