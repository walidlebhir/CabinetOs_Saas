package com.OS.ClinicOs.shared.pagination;

import com.OS.ClinicOs.shared.dto.PageResponse;

import java.util.List;

/**
 * Construit une {@link PageResponse} a partir d'une liste deja chargée.
 *
 * Les endpoints historiques continuent a retourner des listes : ce helper
 * permet d'ajouter des variantes "/page" sans casser les clients existants.
 * La pagination reste deterministe (page en base 0, taille bornee a 100).
 */
public final class PageResponseFactory {

    private PageResponseFactory() {
    }

    public static <T> PageResponse<T> empty(int page, int size) {
        return fromList(List.of(), page, size);
    }

    public static <T> PageResponse<T> fromList(List<T> source, int page, int size) {
        List<T> safeSource = source == null ? List.of() : source;
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), PageRequestFactory.TAILLE_MAX);

        int from = (int) Math.min((long) safePage * safeSize, safeSource.size());
        int to = Math.min(from + safeSize, safeSource.size());
        int total = safeSource.size();
        int totalPages = total == 0 ? 0 : (int) Math.ceil((double) total / safeSize);

        return new PageResponse<>(safeSource.subList(from, to), safePage, safeSize, total, totalPages);
    }
}
