package com.OS.ClinicOs.Jobs.Repository;

import com.OS.ClinicOs.Jobs.Entity.Applications;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ApplicationRepository extends JpaRepository<Applications , UUID> {

    List<Applications> findByJobOffre_Id(UUID jobOffreId);

    List<Applications> findByCandidate_Id(UUID candidateId);

    List<Applications> findByCabinet_Id(UUID cabinetId);

    List<Applications> findByJobOffre_IdAndStatus(UUID jobOffreId, String status);

    Optional<Applications> findByJobOffre_IdAndCandidate_Id(UUID jobOffreId, UUID candidateId);

    boolean existsByJobOffre_IdAndCandidate_Id(UUID jobOffreId, UUID candidateId);

    long countByJobOffre_Id(UUID jobOffreId);

    long countByJobOffre_IdAndStatus(UUID jobOffreId, String status);

}
