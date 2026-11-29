package com.OS.ClinicOs.jobs.services;

import com.OS.ClinicOs.jobs.dto.OffreRequest;
import com.OS.ClinicOs.jobs.dto.OffreResponse;
import com.OS.ClinicOs.jobs.dto.OffreUpdateRequest;
import com.OS.ClinicOs.jobs.entity.Enum.Status;
import com.OS.ClinicOs.jobs.entity.JobOffres;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.UUID;

public interface OffresServices {

    OffreResponse CreateOffre(OffreRequest data);

    OffreResponse GetOffreById(UUID id);




    Page<JobOffres> GetAllOffres(Pageable pageable);

    List<OffreResponse> GetOffresByCabinet(UUID cabinetId);

    List<OffreResponse> GetOffresByStatus(Status status);

    OffreResponse UpdateOffre(UUID id, OffreUpdateRequest data);

    OffreResponse UpdateOffreStatus(UUID id, Status status);

    ResponseEntity<String> DeleteOffre(UUID id);

    long CountOffresByCabinet(UUID cabinetId);


}
