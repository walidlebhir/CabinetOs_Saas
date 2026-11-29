package com.OS.ClinicOs.abonnement.repository;

import com.OS.ClinicOs.abonnement.entity.Plan_Abonnement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PlanAbonnementRepository extends JpaRepository<Plan_Abonnement, UUID> {

    Optional<Plan_Abonnement> findByCode(String code);

    List<Plan_Abonnement> findAllByActifTrueOrderByPrixMensuelAsc();
}
