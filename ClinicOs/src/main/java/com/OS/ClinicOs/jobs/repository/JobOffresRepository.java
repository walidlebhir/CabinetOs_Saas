package com.OS.ClinicOs.jobs.repository;

import com.OS.ClinicOs.jobs.entity.Enum.Status;
import com.OS.ClinicOs.jobs.entity.JobOffres;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Date;
import java.util.List;
import java.util.UUID;

public interface JobOffresRepository extends JpaRepository<JobOffres , UUID > {

    List<JobOffres> findByCabinet_Id(UUID cabinetId);

    List<JobOffres> findByCreatedBy_Id(UUID userId);

    List<JobOffres> findByStatus(Status status);

    List<JobOffres> findByCabinet_IdAndStatus(UUID cabinetId, Status status);

    List<JobOffres> findByCityIgnoreCase(String city);

    List<JobOffres> findBySpecialiteIgnoreCase(String specialite);

    List<JobOffres> findByDeadlineBeforeAndStatus(Date deadline, Status status);

    long countByCabinet_Id(UUID cabinetId);

    boolean existsByCabinet_IdAndTitreIgnoreCase(UUID cabinetId, String titre);

    Page<JobOffres> findAll(Pageable pageable) ;

}
