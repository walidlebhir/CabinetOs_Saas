package com.OS.ClinicOs.dossiermedical.repository;

import com.OS.ClinicOs.dossiermedical.entity.DocumentMedical;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface DocumentMedicalRepository extends JpaRepository<DocumentMedical, UUID> {

    List<DocumentMedical> findAllByDossierMedical_Id(UUID dossierId);
}
