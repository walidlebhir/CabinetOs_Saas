package com.OS.ClinicOs.secretaire.repository;

import com.OS.ClinicOs.secretaire.entity.Secretaire;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SecretaireRepository extends JpaRepository<Secretaire , UUID> {
    List<Secretaire> findByCabinet_Id(UUID cabinetId);

    // listing du personnel du cabinet : le compte est charge explicitement pour ne pas
    // dependre du FetchType par defaut de @OneToOne et eviter un N+1 lors du mapping.
    @Query("""
            SELECT s FROM Secretaire s
            JOIN FETCH s.user
            WHERE s.cabinet.id = :cabinetId
            ORDER BY s.CreatedAt DESC
            """)
    List<Secretaire> findStaffByCabinet(@Param("cabinetId") UUID cabinetId);
    Optional<Secretaire> findByUser_Email(String email);
    List<Secretaire> findByNomContainingIgnoreCase(String nom);
    List<Secretaire> findByPrenomContainingIgnoreCase(String prenom);
    List<Secretaire> findByNomContainingIgnoreCaseAndPrenomContainingIgnoreCase(String nom, String prenom);

    long countByCabinet_Id(UUID cabinetId);

    long countByDeletedAtIsNull();
}
