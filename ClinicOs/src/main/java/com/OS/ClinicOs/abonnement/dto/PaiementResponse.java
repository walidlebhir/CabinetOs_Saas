package com.OS.ClinicOs.abonnement.dto;

import com.OS.ClinicOs.abonnement.entity.Enum.StatusPayement;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record PaiementResponse(
        UUID id,
        UUID abonnementId,
        UUID cabinetId,
        String stripePaymentId,
        BigDecimal montant,
        String devis,
        StatusPayement status,
        LocalDateTime datePaiement
) {
}
