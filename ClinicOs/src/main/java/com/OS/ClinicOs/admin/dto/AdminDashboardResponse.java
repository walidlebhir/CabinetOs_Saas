package com.OS.ClinicOs.admin.dto;

import java.math.BigDecimal;
import java.util.List;

public record AdminDashboardResponse(
        long totalCabinets,
        long cabinetsActifs,
        long cabinetsInactifs,
        long totalMedecins,
        long totalSecretaires,
        long totalPatients,
        long totalRendezVous,
        long rendezVousCeMois,
        long rendezVous30Jours,
        long abonnementsActifs,
        long abonnementsSuspendus,
        long abonnementsAnnules,
        BigDecimal chiffreAffairesEncaisse,
        String devise,
        List<RepartitionVille> repartitionParVille,
        List<RepartitionPlan> repartitionParPlan
) {

    public record RepartitionVille(
            String ville,
            long nombreCabinets
    ) {
    }

    public record RepartitionPlan(
            String planCode,
            String planNom,
            long nombreAbonnements
    ) {
    }
}
