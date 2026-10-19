package com.OS.ClinicOs.shared.dto;

import org.springframework.data.domain.Page;

import java.util.List;
import java.util.function.Function;

/**
 * Enveloppe de pagination stable cote API.
 *
 * On n'expose pas directement la structure Spring Data ({@code Page}) : ce
 * dernier est un contrat interne dont la forme JSON change selon la version.
 * {@code page} est en base 0, comme attendu par Pageable.
 */
public record PageResponse<T>(
        List<T> content,
        int page,
        int size,
        long total,
        int totalPages
) {

    public static <T> PageResponse<T> of(Page<T> source) {
        return new PageResponse<>(
                source.getContent(),
                source.getNumber(),
                source.getSize(),
                source.getTotalElements(),
                source.getTotalPages()
        );
    }

    /**
     * Projette le contenu d'une page tout en conservant les metadonnees.
     * Indispensable quand le service renvoie des DTO et non des entites.
     */
    public <R> PageResponse<R> map(Function<? super T, ? extends R> mapper) {
        return new PageResponse<R>(
                this.content.stream().<R>map(mapper).toList(),
                this.page,
                this.size,
                this.total,
                this.totalPages
        );
    }
}
