package com.OS.ClinicOs.cabinet.Services;

import com.OS.ClinicOs.cabinet.Dto.CabinetInfoResponse;
import com.OS.ClinicOs.cabinet.Dto.CabinetStaffStatsResponse;
import com.OS.ClinicOs.cabinet.Dto.CabinetStaffUserResponse;
import com.OS.ClinicOs.cabinet.Entity.Cabinet;
import com.OS.ClinicOs.medecin.Entity.Medecin;
import com.OS.ClinicOs.medecin.Repository.MedecinRepository;
import com.OS.ClinicOs.secretaire.Entity.Secretaire;
import com.OS.ClinicOs.secretaire.Repository.SecretaireRepository;
import com.OS.ClinicOs.user.Entity.User;
import com.OS.ClinicOs.user.Entity.Enum.Role;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

/**
 * Lecture des informations du cabinet et de son personnel, destinees a
 * l'espace admin du cabinet.
 */
@Service
public class CabinetStaffService {

    private final CabinetAdminGuard cabinetAdminGuard;
    private final MedecinRepository medecinRepository;
    private final SecretaireRepository secretaireRepository;

    public CabinetStaffService(
            CabinetAdminGuard cabinetAdminGuard,
            MedecinRepository medecinRepository,
            SecretaireRepository secretaireRepository
    ) {
        this.cabinetAdminGuard = cabinetAdminGuard;
        this.medecinRepository = medecinRepository;
        this.secretaireRepository = secretaireRepository;
    }

    @Transactional(readOnly = true)
    public CabinetInfoResponse getInfosCabinet(UUID cabinetId, UserDetails userConnecte) {
        Cabinet cabinet = this.cabinetAdminGuard.verifier(userConnecte, cabinetId);

        return new CabinetInfoResponse(
                cabinet.getId().toString(),
                cabinet.getNom(),
                cabinet.getSpecialite(),
                cabinet.getVille(),
                cabinet.getLocalisation(),
                cabinet.getStatus() == null ? null : cabinet.getStatus().name(),
                cabinet.getAdmin() != null ? cabinet.getAdmin().getEmail() : null,
                cabinet.getLatitude(),
                cabinet.getLongitude(),
                Boolean.TRUE.equals(cabinet.getEmailEnabled()),
                this.medecinRepository.countByCabinet_Id(cabinetId),
                this.secretaireRepository.countByCabinet_Id(cabinetId)
        );
    }

    /**
     * Personnel du cabinet : son administrateur, ses medecins et ses secretaires.
     * Les profils sans compte associe sont ignores : sans identifiant de connexion
     * ils ne sont pas exploitables depuis l'espace cabinet.
     */
    @Transactional(readOnly = true)
    public List<CabinetStaffUserResponse> getPersonnel(UUID cabinetId, UserDetails userConnecte) {
        Cabinet cabinet = this.cabinetAdminGuard.verifier(userConnecte, cabinetId);

        List<CabinetStaffUserResponse> personnel = new ArrayList<>();

        this.medecinRepository.findStaffByCabinet(cabinetId)
                .stream()
                .map(this::fromMedecin)
                .filter(Objects::nonNull)
                .forEach(personnel::add);

        this.secretaireRepository.findStaffByCabinet(cabinetId)
                .stream()
                .map(this::fromSecretaire)
                .filter(Objects::nonNull)
                .forEach(personnel::add);

        User admin = cabinet.getAdmin();
        if (admin != null) {
            personnel.add(new CabinetStaffUserResponse(
                    admin.getId(),
                    admin.getName(),
                    admin.getEmail(),
                    admin.getRole(),
                    admin.getIsActive(),
                    null,
                    "ADMIN",
                    null,
                    null,
                    null,
                    admin.getCreatedAt()
            ));
        }

        personnel.sort(Comparator.comparing(
                (CabinetStaffUserResponse staff) -> staff.createdAt() == null
                        ? LocalDateTime.MIN
                        : staff.createdAt()
        ).reversed());

        return personnel;
    }

    /**
     * Les statistiques sont derivees de la liste et non de compteurs separes :
     * une seule source de verite, et le total ne peut pas diverger du tableau affiche.
     */
    @Transactional(readOnly = true)
    public CabinetStaffStatsResponse getStatsPersonnel(UUID cabinetId, UserDetails userConnecte) {
        List<CabinetStaffUserResponse> personnel = this.getPersonnel(cabinetId, userConnecte);

        long admins = personnel.stream().filter(staff -> staff.role() == Role.ADMIN).count();
        long medecins = personnel.stream().filter(staff -> staff.role() == Role.MEDECIN).count();
        long secretaires = personnel.stream().filter(staff -> staff.role() == Role.SECRETAIRE).count();
        long actifs = personnel.stream().filter(staff -> Boolean.TRUE.equals(staff.isActive())).count();

        return new CabinetStaffStatsResponse(
                personnel.size(),
                admins,
                medecins,
                secretaires,
                actifs,
                personnel.size() - actifs
        );
    }

    private CabinetStaffUserResponse fromMedecin(Medecin medecin) {
        User user = medecin.getUser();
        if (user == null) {
            return null;
        }

        return new CabinetStaffUserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getIsActive(),
                medecin.getId(),
                "MEDECIN",
                medecin.getSpecialite(),
                medecin.getTeliphone(),
                medecin.getPhotoUrl(),
                user.getCreatedAt()
        );
    }

    private CabinetStaffUserResponse fromSecretaire(Secretaire secretaire) {
        User user = secretaire.getUser();
        if (user == null) {
            return null;
        }

        return new CabinetStaffUserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getIsActive(),
                secretaire.getId(),
                "SECRETAIRE",
                null,
                secretaire.getTeliphone(),
                null,
                user.getCreatedAt()
        );
    }
}
