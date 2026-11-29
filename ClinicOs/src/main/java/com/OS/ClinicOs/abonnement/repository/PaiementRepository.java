package com.OS.ClinicOs.abonnement.repository;

import com.OS.ClinicOs.abonnement.entity.Paiement;
import com.OS.ClinicOs.abonnement.entity.Enum.StatusPayement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;
public interface PaiementRepository extends JpaRepository<Paiement, UUID> {

    List<Paiement> findAllByCabinet_IdOrderByDatePaiementDesc(UUID cabinetId);

    List<Paiement> findAllByAbonnement_IdOrderByDatePaiementDesc(UUID abonnementId);

    boolean existsByStripePaymentId(String stripePaymentId);

    long countByStatus(StatusPayement status);

    long countByAbonnement_Id(UUID abonnementId);

    // comptage groupe : un seul tour de base pour toute une page d'abonnements
    @Query("SELECT p.abonnement.id, COUNT(p) FROM Paiement p WHERE p.abonnement.id IN :ids GROUP BY p.abonnement.id")
    List<Object[]> countPaiementsByAbonnementIds(@Param("ids") List<UUID> ids);

    @Query("SELECT COALESCE(SUM(p.montant), 0) FROM Paiement p WHERE p.status = :status")
    java.math.BigDecimal sumMontantByStatus(@Param("status") StatusPayement status);
}
