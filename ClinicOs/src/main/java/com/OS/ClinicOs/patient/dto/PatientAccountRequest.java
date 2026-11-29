package com.OS.ClinicOs.patient.dto;

import com.OS.ClinicOs.patient.entity.Enum.SEX;

import java.time.LocalDate;

public record PatientAccountRequest(
        String nom,
        String email,
        LocalDate date_naissance,
        SEX sex,
        String groupe_sanguin,
        String allergie,
        String antecedents,
        String adresse,
        String ville
) {
}
