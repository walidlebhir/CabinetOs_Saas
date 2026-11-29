package com.OS.ClinicOs.jobs.dto;

import com.OS.ClinicOs.jobs.entity.Enum.ContraType;
import com.OS.ClinicOs.jobs.entity.Enum.Status;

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
