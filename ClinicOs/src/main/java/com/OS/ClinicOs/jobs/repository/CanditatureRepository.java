package com.OS.ClinicOs.jobs.repository;

import com.OS.ClinicOs.jobs.entity.CandidateProfil;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CanditatureRepository extends JpaRepository<CandidateProfil , UUID> {

    Optional<CandidateProfil> findByUser_Id(UUID userId);

    boolean existsByUser_Id(UUID userId);

    List<CandidateProfil> findBySpecialiteIgnoreCase(String specialite);

    List<CandidateProfil> findByCityIgnoreCase(String city);

    List<CandidateProfil> findBySpecialiteIgnoreCaseAndCityIgnoreCase(String specialite, String city);

}
