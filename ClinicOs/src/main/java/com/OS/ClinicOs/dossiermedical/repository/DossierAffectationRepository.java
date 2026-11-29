package com.OS.ClinicOs.dossiermedical.repository;

import com.OS.ClinicOs.dossiermedical.entity.DossierAffectation;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.*;

public interface DossierAffectationRepository extends JpaRepository<DossierAffectation, UUID> {
    Optional<DossierAffectation> findByDossier_Id(UUID dossierId);
    List<DossierAffectation> findAllByDestinataire_User_IdOrderByCreatedAtDesc(UUID userId);
    List<DossierAffectation> findAllByDossier_Medecin_IdOrderByCreatedAtDesc(UUID medecinId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from DossierAffectation a where a.id = :id")
    Optional<DossierAffectation> findLockedById(@Param("id") UUID id);
}
