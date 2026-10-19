package com.OS.ClinicOs.dossierMedical.Repository;

import com.OS.ClinicOs.dossierMedical.Entity.Dossier_medical;
import com.OS.ClinicOs.medecin.Entity.Medecin;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface DossiermedicalRepository extends JpaRepository<Dossier_medical , UUID> {

    List<Dossier_medical> findAllByMedecin(Medecin medecin);

    Optional<Dossier_medical> findByRendezvous_Id(UUID rendezvousId);

    List<Dossier_medical> findAllByMedecin_Cabinet_Id(UUID cabinetId);
}
