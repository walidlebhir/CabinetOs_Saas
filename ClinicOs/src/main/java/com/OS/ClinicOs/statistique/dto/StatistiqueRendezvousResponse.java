package com.OS.ClinicOs.statistique.dto;

/**
 * Chiffres des rendez-vous, Calcules cote serveur a partir des statuts reels.
 * "Acceptes" regroupe les rendez-vous CONFIRME et TERMINE.
 */
public record StatistiqueRendezvousResponse(
        long total,
        long acceptes,
        long enAttente,
        long termines,
        long annules,
        long absents,
        double tauxAcceptation
) {
}
