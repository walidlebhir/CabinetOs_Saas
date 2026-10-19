package com.OS.ClinicOs.chat.Dto;

// erreur renvoyee uniquement a l'utilisateur a l'origine d'un envoi STOMP invalide
public record ChatErreurPayload(
        String message
) {
}
