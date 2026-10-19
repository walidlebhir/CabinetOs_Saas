package com.OS.ClinicOs.avis.Repository;

import com.OS.ClinicOs.avis.Entity.Avis;
import com.OS.ClinicOs.avis.Entity.Enum.StatusAvis;
import com.OS.ClinicOs.renezvous.Entity.Rendezvous;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AvisRepository extends JpaRepository<Avis, UUID> {

    List<Avis> findAllByRendezvous_Id(UUID rendezvousId);

    List<Avis> findAllByRendezvous(Rendezvous rendezvous);

    List<Avis> findAllByRendezvous_IdAndStatus(UUID rendezvousId, StatusAvis status);

    Optional<Avis> findByRendezvous_Id(UUID rendezvousId);
}
