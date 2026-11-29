package com.OS.ClinicOs.cabinet.dto;

/**
 * Repartition du personnel d'un cabinet, calculee sur la meme base que la
 * liste des comptes pour eviter que les deux se desynchronisent.
 */
public record CabinetStaffStatsResponse(
        long total,
        long admins,
        long medecins,
        long secretaires,
        long comptesActifs,
        long comptesDesactives
) {
}
