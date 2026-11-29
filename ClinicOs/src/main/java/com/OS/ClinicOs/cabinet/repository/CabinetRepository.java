package com.OS.ClinicOs.cabinet.repository;

import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.cabinet.entity.Enum.Status;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface CabinetRepository extends JpaRepository<Cabinet, UUID> {

    List<Cabinet> findByAdmin_Email(String email);

    long countByStatus(Status status);

    List<Cabinet> findAllByOrderByCreatedAtDesc();

    // NB : ne pas utiliser CONCAT('%', :param, '%') ici. En PostgreSQL, CONCAT est
    // variadique "any" et un parametre non type y est resolu en bytea, ce qui fait
    // echouer la requete avec "function lower(bytea) does not exist".
    // Le cast explicite en text impose le bon type a l'operateur ||.
    @Query("""
            SELECT c FROM Cabinet c
            WHERE (:statut IS NULL OR c.status = :statut)
              AND (:ville IS NULL
                   OR LOWER(c.ville) LIKE '%' || LOWER(CAST(:ville AS text)) || '%')
              AND (:specialite IS NULL
                   OR LOWER(c.specialite) LIKE '%' || LOWER(CAST(:specialite AS text)) || '%')
              AND (:recherche IS NULL
                   OR LOWER(c.nom) LIKE '%' || LOWER(CAST(:recherche AS text)) || '%'
                   OR LOWER(c.ville) LIKE '%' || LOWER(CAST(:recherche AS text)) || '%'
                   OR LOWER(c.specialite) LIKE '%' || LOWER(CAST(:recherche AS text)) || '%')
            ORDER BY c.createdAt DESC
            """)
    List<Cabinet> searchForAdmin(
            @Param("statut") Status statut,
            @Param("ville") String ville,
            @Param("specialite") String specialite,
            @Param("recherche") String recherche
    );

    /** Listing public pagine utilise par l'ecran mobile des cabinets. */
    @Query("""
            SELECT c FROM Cabinet c
            WHERE (:ville IS NULL
                    OR LOWER(c.ville) LIKE '%' || LOWER(CAST(:ville AS text)) || '%')
              AND (:specialite IS NULL
                    OR LOWER(c.specialite) LIKE '%' || LOWER(CAST(:specialite AS text)) || '%')
              AND (:recherche IS NULL
                    OR LOWER(c.nom) LIKE '%' || LOWER(CAST(:recherche AS text)) || '%'
                    OR LOWER(c.ville) LIKE '%' || LOWER(CAST(:recherche AS text)) || '%'
                    OR LOWER(c.specialite) LIKE '%' || LOWER(CAST(:recherche AS text)) || '%')
            ORDER BY c.createdAt DESC
            """)
    Page<Cabinet> searchPublic(
            @Param("ville") String ville,
            @Param("specialite") String specialite,
            @Param("recherche") String recherche,
            Pageable pageable
    );

    @Query("""
            SELECT DISTINCT c.specialite FROM Cabinet c
            WHERE c.specialite IS NOT NULL AND TRIM(c.specialite) <> ''
            ORDER BY c.specialite ASC
            """)
    List<String> findDistinctSpecialites();
}
