package com.OS.ClinicOs.abonnement.repository;

import com.OS.ClinicOs.abonnement.entity.Abonnement;
import com.OS.ClinicOs.abonnement.entity.Enum.StatusAbonnement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AbonnementRepository extends JpaRepository<Abonnement, UUID> {

    Optional<Abonnement> findByCabinet_Id(UUID cabinetId);

    Optional<Abonnement> findByCabinet_IdAndStatus(UUID cabinetId, StatusAbonnement status);

    List<Abonnement> findAllByStatus(StatusAbonnement status);

    List<Abonnement> findAllByCabinet_IdOrderByCreatedAtDesc(UUID cabinetId);

    boolean existsByCabinet_IdAndStatus(UUID cabinetId, StatusAbonnement status);

    long countByStatus(StatusAbonnement status);

    long countByPlan_Id(UUID planId);

    long countByPlan_IdAndStatus(UUID planId, StatusAbonnement status);

    long countByDeletedAtIsNull();

    // listing plateforme : jointures sur le plan et le cabinet pour eviter un N+1.
    // NB : CAST(... AS text) obligatoire, sans quoi PostgreSQL resout le parametre
    // en bytea et la requete echoue avec "function lower(bytea) does not exist".
    @Query("""
            SELECT a FROM Abonnement a
            JOIN FETCH a.plan p
            JOIN FETCH a.cabinet c
            WHERE (:statut IS NULL OR a.status = :statut)
              AND (:planCode IS NULL OR p.code = :planCode)
              AND (:cabinetId IS NULL OR c.id = :cabinetId)
              AND (:recherche IS NULL
                   OR LOWER(c.nom) LIKE '%' || LOWER(CAST(:recherche AS text)) || '%')
            ORDER BY a.createdAt DESC
            """)
    List<Abonnement> searchForAdmin(
            @Param("statut") StatusAbonnement statut,
            @Param("planCode") String planCode,
            @Param("cabinetId") UUID cabinetId,
            @Param("recherche") String recherche
    );

    @Query("""
            SELECT a FROM Abonnement a
            JOIN FETCH a.plan p
            JOIN FETCH a.cabinet c
            WHERE p.id = :planId
            ORDER BY a.createdAt DESC
            """)
    List<Abonnement> findAllByPlan_IdForAdmin(@Param("planId") UUID planId);
}
