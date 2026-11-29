package com.OS.ClinicOs.patient.repository;

import com.OS.ClinicOs.patient.entity.Patient;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PatientRepository extends JpaRepository<Patient, UUID> {

    Optional<Patient> findByUser_EmailAndDeletedAtIsNull(String email);

    long countByDeletedAtIsNull();

    // recherche des patients par nom ou email (prise de rendez-vous par la secretaire)
    @Query("""
            SELECT p FROM Patient p
            WHERE p.user IS NOT NULL
              AND (LOWER(p.user.name) LIKE LOWER(CONCAT('%', :recherche, '%'))
                OR LOWER(p.user.email) LIKE LOWER(CONCAT('%', :recherche, '%')))
            ORDER BY p.user.name ASC
            """)
    List<Patient> rechercherParNomOuEmail(@Param("recherche") String recherche, Pageable pageable);

    @Query("""
            SELECT p FROM Patient p
            WHERE p.user IS NOT NULL
              AND (LOWER(p.user.name) LIKE LOWER(CONCAT('%', :recherche, '%'))
                OR LOWER(p.user.email) LIKE LOWER(CONCAT('%', :recherche, '%')))
            ORDER BY p.user.name ASC
            """)
    Page<Patient> searchParNomOuEmailPage(@Param("recherche") String recherche, Pageable pageable);
}
