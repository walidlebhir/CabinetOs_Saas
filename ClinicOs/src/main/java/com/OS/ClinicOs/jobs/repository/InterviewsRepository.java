package com.OS.ClinicOs.jobs.repository;

import com.OS.ClinicOs.jobs.entity.Enum.StatusInterview;
import com.OS.ClinicOs.jobs.entity.Interviews;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface InterviewsRepository extends JpaRepository<Interviews , UUID> {

    List<Interviews> findByApplication_Id(UUID applicationId);

    List<Interviews> findByApplication_IdOrderByScheduledAtAsc(UUID applicationId);

    List<Interviews> findByInterviewer_Id(UUID interviewerId);

    List<Interviews> findByInterviewer_IdAndStatus(UUID interviewerId, StatusInterview status);

    List<Interviews> findByStatus(StatusInterview status);

    List<Interviews> findByApplication_Cabinet_Id(UUID cabinetId);

    Optional<Interviews> findFirstByApplication_IdOrderByScheduledAtDesc(UUID applicationId);

    boolean existsByApplication_IdAndStatus(UUID applicationId, StatusInterview status);

    long countByApplication_Id(UUID applicationId);

}
