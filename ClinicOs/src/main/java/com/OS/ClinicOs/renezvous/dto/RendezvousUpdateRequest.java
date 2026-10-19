package com.OS.ClinicOs.renezvous.dto;

import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Requete de report (modification de date/heure) d'un rendez-vous existant.
 * Utilisee par le patient pour deplacer son propre rendez-vous.
 */
public record RendezvousUpdateRequest(
        LocalDate date_rendezvous,
        LocalTime heur_debut,
        LocalTime heur_fin,
        String motif
) {
}
