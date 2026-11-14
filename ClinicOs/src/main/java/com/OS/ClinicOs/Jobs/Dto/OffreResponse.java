package com.OS.ClinicOs.Jobs.Dto;

import com.OS.ClinicOs.Jobs.Entity.Enum.ContraType;
import com.OS.ClinicOs.Jobs.Entity.Enum.Status;

import java.time.LocalDateTime;
import java.util.Date;
import java.util.UUID;

public record OffreResponse(
        UUID id,
        String titre,
        String description,
        String specialite,
        ContraType contrattype,
        String city,
        Status status,
        Date deadline,
        UUID cabinetId,
        String cabinetNom,
        UUID createdById,
        String createdByName,
        LocalDateTime createdAt
) {
}
