package com.OS.ClinicOs.renezvous.repository;

import com.OS.ClinicOs.medecin.entity.Medecin;
import com.OS.ClinicOs.patient.entity.Patient;
import com.OS.ClinicOs.renezvous.entity.Enum.Status_RendezVous;
import com.OS.ClinicOs.renezvous.entity.Rendezvous;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface RendezvousRepository extends JpaRepository<Rendezvous , UUID> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from Rendezvous r where r.id = :id")
    Optional<Rendezvous> findLockedForDossier(@Param("id") UUID id);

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

    // =====================================================================
    // Statistiques du dashboard. Un cabinetId null = toute la plateforme
    // (le super administrateur n'est pas rattache a un seul cabinet).
    // =====================================================================

    @Query("""
            SELECT COUNT(r) FROM Rendezvous r
            WHERE (:cabinetId IS NULL OR r.medecin.cabinet.id = :cabinetId)
              AND (:statut IS NULL OR r.status = :statut)
            """)
    long countStatistique(@Param("cabinetId") UUID cabinetId,
                          @Param("statut") Status_RendezVous statut);

    @Query("""
            SELECT COUNT(DISTINCT r.patient.id) FROM Rendezvous r
            WHERE (:cabinetId IS NULL OR r.medecin.cabinet.id = :cabinetId)
            """)
    long countPatientsStatistique(@Param("cabinetId") UUID cabinetId);

    @Query("""
            SELECT r FROM Rendezvous r
            WHERE (:cabinetId IS NULL OR r.medecin.cabinet.id = :cabinetId)
              AND r.dateRendezvous = :date
            """)
    List<Rendezvous> findActiviteDuJour(@Param("cabinetId") UUID cabinetId,
                                        @Param("date") LocalDate date);

    @Query("""
            SELECT r.medecin.id, r.medecin.nom, r.medecin.prenom,
                   r.medecin.specialite, COUNT(r)
            FROM Rendezvous r
            WHERE (:cabinetId IS NULL OR r.medecin.cabinet.id = :cabinetId)
              AND r.dateRendezvous BETWEEN :debut AND :fin
            GROUP BY r.medecin.id, r.medecin.nom, r.medecin.prenom, r.medecin.specialite
            ORDER BY COUNT(r) DESC
            """)
    List<Object[]> countRendezvousParMedecin(@Param("cabinetId") UUID cabinetId,
                                             @Param("debut") LocalDate debut,
                                             @Param("fin") LocalDate fin);
}
