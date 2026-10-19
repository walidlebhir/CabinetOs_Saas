package com.OS.ClinicOs.medecin.Repository;

import com.OS.ClinicOs.medecin.Entity.Medecin;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MedecinRepository extends JpaRepository<Medecin , UUID> {

    List<Medecin> findByCabinet_Id(UUID cabinetId) ;

    // listing du personnel du cabinet : le compte est charge explicitement pour ne pas
    // dependre du FetchType par defaut de @OneToOne et eviter un N+1 lors du mapping.
    @Query("""
            SELECT m FROM Medecin m
            JOIN FETCH m.user
            WHERE m.cabinet.id = :cabinetId
            ORDER BY m.CreatedAt DESC
            """)
    List<Medecin> findStaffByCabinet(@Param("cabinetId") UUID cabinetId) ;

    Optional<Medecin> findByUser_Email(String email);

    boolean existsByNumeroOrderAndDeletedAtIsNull(String numeroOrder) ;

    @Query(value = "SELECT * FROM medecin WHERE id = :id" , nativeQuery = true)
    Optional<Medecin> findByIdIncludingDeleted(@Param("id") UUID id) ;

    long countByDeletedAtIsNull();

    long countByCabinet_Id(UUID cabinetId);
}
