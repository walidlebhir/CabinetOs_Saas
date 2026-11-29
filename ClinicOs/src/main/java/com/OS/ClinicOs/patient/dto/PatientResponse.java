package com.OS.ClinicOs.patient.dto;

import com.OS.ClinicOs.patient.entity.Enum.SEX;

import java.time.LocalDate;
import java.util.UUID;

public record PatientResponse(
        UUID id,
        String name,
        String email,
        LocalDate date_naissance,
        SEX sex,
        String groupe_sanguin,
        String allergie,
        String antecedents,
        String adresse,
        String ville,
        String photoUrl
) {
}
