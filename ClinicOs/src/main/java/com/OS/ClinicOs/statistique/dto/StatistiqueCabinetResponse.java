package com.OS.ClinicOs.statistique.dto;

import java.util.List;

/**
 * Payload complet du tableau de bord. Tout est calcule par le backend afin que
 * le dashboard admin ne soit plus alimente par des donnees de demonstration.
 */
public record StatistiqueCabinetResponse(
        StatistiqueRendezvousResponse rendezvous,
        StatistiquePersonnelResponse personnel,
        List<ActivitePoint> activiteJournaliere,
        List<TopMedecin> topMedecins,
        List<RepartitionSpecialite> repartitionSpecialites,
        String periodePic,
        String periodeLibelle
) {
}
