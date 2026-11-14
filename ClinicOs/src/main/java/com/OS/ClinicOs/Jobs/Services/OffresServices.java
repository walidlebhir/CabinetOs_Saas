package com.OS.ClinicOs.Jobs.Services;

import com.OS.ClinicOs.Jobs.Dto.OffreRequest;
import com.OS.ClinicOs.Jobs.Dto.OffreResponse;
import com.OS.ClinicOs.Jobs.Dto.OffreUpdateRequest;
import com.OS.ClinicOs.Jobs.Entity.Enum.Status;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.UUID;

public interface OffresServices {

    OffreResponse CreateOffre(OffreRequest data);

    OffreResponse GetOffreById(UUID id);

    List<OffreResponse> GetAllOffres();

    List<OffreResponse> GetOffresByCabinet(UUID cabinetId);

    List<OffreResponse> GetOffresByStatus(Status status);

    OffreResponse UpdateOffre(UUID id, OffreUpdateRequest data);

    OffreResponse UpdateOffreStatus(UUID id, Status status);

    ResponseEntity<String> DeleteOffre(UUID id);

    long CountOffresByCabinet(UUID cabinetId);


}
