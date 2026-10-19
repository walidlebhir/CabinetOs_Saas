package com.OS.ClinicOs.renezvous.Repository;

import com.OS.ClinicOs.medecin.Entity.Medecin;
import com.OS.ClinicOs.patient.Entity.Patient;
import com.OS.ClinicOs.renezvous.Entity.Rendezvous;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface RendezvousRepository extends JpaRepository<Rendezvous , UUID> {

    Optional<Rendezvous> findByDateRendezvous(LocalDate dateRendezvous);
    List<Rendezvous> findAllByDateRendezvous(LocalDate dateRendezvous);
    List<Rendezvous> findAllByMedecin(Medecin medecin );
    List<Rendezvous> findAllByMedecin_Cabinet_Id(UUID cabinetId);
    List<Rendezvous> findAllByPatient(Patient patient);

    // nb de rendez-vous d'un cabinet sur une periode, pour le quota du plan :
    long countByMedecin_Cabinet_IdAndDateRendezvousBetween(UUID cabinetId, LocalDate debut, LocalDate fin);

    // nb de patients distincts ayant consulte au moins une fois dans le cabinet :
    @Query("SELECT COUNT(DISTINCT r.patient.id) FROM Rendezvous r WHERE r.medecin.cabinet.id = :cabinetId")
    long countDistinctPatientsByCabinet(@Param("cabinetId") UUID cabinetId);

    long countByDeletedAtIsNull();

    long countByDateRendezvousBetweenAndDeletedAtIsNull(LocalDate debut, LocalDate fin);
}
