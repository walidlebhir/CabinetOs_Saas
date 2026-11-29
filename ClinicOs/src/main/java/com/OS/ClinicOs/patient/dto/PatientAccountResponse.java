package com.OS.ClinicOs.patient.dto;

import java.util.UUID;

public record PatientAccountResponse(
        UUID patientId,
        String email,
        String generatedPassword
) {
}
