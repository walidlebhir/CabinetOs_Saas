package com.OS.ClinicOs.abonnement.dto;

import com.OS.ClinicOs.abonnement.entity.Enum.Periode;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record ChangerPlanRequest(
        @NotNull(message = "L'identifiant du plan est obligatoire")
        UUID planId,

        @NotNull(message = "La periode de facturation est obligatoire")
        Periode periode
) {
}
