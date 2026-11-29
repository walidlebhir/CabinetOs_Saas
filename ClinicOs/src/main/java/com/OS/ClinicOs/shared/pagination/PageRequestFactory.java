package com.OS.ClinicOs.shared.pagination;

import org.springframework.data.domain.PageRequest;

/**
 * Centre le bornage des parametres de pagination utilises par les endpoints
 * "/page" : page en base 0, taille entre 1 et 100.
 */
public final class PageRequestFactory {

    public static final int TAILLE_MAX = 100;

    private PageRequestFactory() {
    }

    public static PageRequest of(int page, int size) {
        int pageSure = Math.max(page, 0);
        int tailleSure = Math.min(Math.max(size, 1), TAILLE_MAX);
        return PageRequest.of(pageSure, tailleSure);
    }
}
