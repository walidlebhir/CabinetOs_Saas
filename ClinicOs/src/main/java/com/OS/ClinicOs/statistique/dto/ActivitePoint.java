package com.OS.ClinicOs.statistique.dto;

/**
 * Point du graphique d'activite : une heure de la journee, avec le total des
 * rendez-vous et ceux qui ont ete acceptes.
 */
public record ActivitePoint(
        String time,
        long rendezvous,
        long acceptes
) {
}
