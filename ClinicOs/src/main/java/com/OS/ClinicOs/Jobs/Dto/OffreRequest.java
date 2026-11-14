package com.OS.ClinicOs.Jobs.Dto;

import com.OS.ClinicOs.Jobs.Entity.Enum.ContraType;
import com.OS.ClinicOs.Jobs.Entity.Enum.Status;

import java.util.Date;
import java.util.UUID;

public record OffreRequest(
        String titre,
        String description,
        String specialite,
        ContraType contrattype,
        String city,
        Status status,
        Date deadline,
        UUID cabinetId,
        UUID createdById
) {
}
