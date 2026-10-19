package com.OS.ClinicOs.chat.Entity.Enum;

// Types de conversations disponibles dans la messagerie
public enum TypeConversation {
    // conversation entre le patient et les medecins du cabinet
    PATIENT_MEDECIN,
    // conversation entre le patient et les secretaires du cabinet
    PATIENT_SECRETAIRE,
    // canal interne du cabinet (admin + medecins + secretaires)
    EQUIPE
}
