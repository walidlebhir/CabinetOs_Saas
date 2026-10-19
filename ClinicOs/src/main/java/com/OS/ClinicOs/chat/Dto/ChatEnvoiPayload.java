package com.OS.ClinicOs.chat.Dto;

import java.util.UUID;

// charge utile d'envoi d'un message (STOMP /app/chat.send ou REST)
public record ChatEnvoiPayload(
        UUID conversationId,
        String contenu
) {
}
