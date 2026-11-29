package com.OS.ClinicOs.cabinet.dto;

import com.OS.ClinicOs.cabinet.entity.Enum.Status;

import java.util.UUID;

public record CabinetResponse(
        UUID id,
        String nom,
        String specialite,
        String ville,
        String localisation,
        Status status,
        Double latitude ,
        Double longitude
) {
}
