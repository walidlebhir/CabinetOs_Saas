package com.OS.ClinicOs.patient.Dto;

import java.util.UUID;

public record PatientAccountResponse(
        UUID patientId,
        String email,
        String generatedPassword
) {
}
