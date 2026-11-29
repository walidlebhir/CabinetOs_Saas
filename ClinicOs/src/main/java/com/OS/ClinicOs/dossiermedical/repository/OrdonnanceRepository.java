package com.OS.ClinicOs.dossiermedical.repository;

import com.OS.ClinicOs.dossiermedical.entity.Ordonnance;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrdonnanceRepository extends JpaRepository<Ordonnance , Long> {
}
