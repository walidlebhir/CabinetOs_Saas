package com.OS.ClinicOs.jobs.services;

import com.OS.ClinicOs.jobs.dto.OffreRequest;
import com.OS.ClinicOs.jobs.dto.OffreResponse;
import com.OS.ClinicOs.jobs.entity.JobOffres;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.UUID;

public interface OffresServices {
    OffreResponse CreateOffre(OffreRequest data);
    OffreResponse GetOffreById(UUID id);
    Page<JobOffres> GetAllOffres(Pageable pageable);
}
