package com.OS.ClinicOs.Jobs.Dto;

import com.OS.ClinicOs.Jobs.Entity.Enum.ContraType;
import com.OS.ClinicOs.Jobs.Entity.Enum.Status;

import java.util.Date;

public record OffreUpdateRequest(
        String titre,
        String description,
        String specialite,
        ContraType contrattype,
        String city,
        Status status,
        Date deadline
) {
}
