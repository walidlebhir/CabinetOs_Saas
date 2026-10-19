package com.OS.ClinicOs.chat.Dto;

import com.OS.ClinicOs.chat.Entity.Enum.TypeConversation;

import java.time.LocalDateTime;
import java.util.UUID;

// conversation renvoyee a l'interface : titre/sous-titre calcules selon le role du lecteur
public record ConversationResponse(
        UUID id,
        TypeConversation type,
        String titre,
        String sousTitre,
        UUID cabinetId,
        String cabinetNom,
        UUID patientId,
        String nomPatient,
        String dernierMessage,
        LocalDateTime dernierMessageAt,
        String dernierExpediteurNom,
        long nonLus
) {
}
