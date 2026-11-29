package com.OS.ClinicOs.patient.Services;

import com.OS.ClinicOs.dossiermedical.dto.*;
import com.OS.ClinicOs.dossiermedical.entity.*;
import com.OS.ClinicOs.dossiermedical.entity.Enum.StatutAffectation;
import com.OS.ClinicOs.dossiermedical.repository.*;
import com.OS.ClinicOs.shared.dto.PageResponse;
import com.OS.ClinicOs.shared.exception.exception_per.*;
import com.OS.ClinicOs.shared.pagination.PageResponseFactory;
import com.OS.ClinicOs.user.entity.Enum.Role;
import com.OS.ClinicOs.user.entity.User;
import com.OS.ClinicOs.user.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class PatientDossierValidationService {

    private final UserRepository users;
    private final DossierAffectationRepository demandes;
    private final DossiermedicalRepository dossiers;

    public PatientDossierValidationService(UserRepository users,
            DossierAffectationRepository demandes, DossiermedicalRepository dossiers) {
        this.users = users;
        this.demandes = demandes;
        this.dossiers = dossiers;
    }

    @Transactional(readOnly = true)
    public List<AffectationResponse> demandes(String email) {
        return demandes.findAllByDestinataire_User_IdOrderByCreatedAtDesc(patientConnecte(email).getId())
                .stream().map(AffectationResponse::from).toList();
    }

    @Transactional
    public AffectationResponse decider(String email, UUID id, boolean accepter) {

        User patient = patientConnecte(email);

        DossierAffectation demande = demandes.findLockedById(id)
                .orElseThrow(() -> new RessourceNotFoundException("Demande introuvable."));
        if (!patient.getId().equals(demande.getDestinataire().getUser().getId())) {
            throw new AccessDeniedException("Cette demande ne vous est pas destinee.");
        }
        StatutAffectation decision = accepter ? StatutAffectation.ACCEPTEE : StatutAffectation.REFUSEE;
        if (demande.getStatut() == decision) {
            return AffectationResponse.from(demande);
        }
        if (demande.getStatut() != StatutAffectation.EN_ATTENTE) {
            throw new RegleMetierException("Cette demande a deja ete traitee.");
        }

        if (accepter) {
            Dossier_medical dossier = demande.getDossier();
            if (dossier.getPatient() != null
                    && !dossier.getPatient().getId().equals(demande.getDestinataire().getId())) {
                throw new RegleMetierException("Le dossier est deja affecte a un autre patient.");
            }
            dossier.setPatient(demande.getDestinataire());
            dossiers.save(dossier);
        }
        demande.setStatut(decision);
        demande.setDecidedAt(LocalDateTime.now());
        demandes.save(demande);
        return AffectationResponse.from(demande);
    }

    @Transactional(readOnly = true)
    public List<DossieMedicaleResponse> dossiers(String email) {
        return dossiers.findAllByPatient_User_Id(patientConnecte(email).getId())
                .stream().map(DossieMedicaleResponse::from).toList();
    }


    @Transactional(readOnly = true)
    public PageResponse<DossieMedicaleResponse> dossiersPage(String email, int page, int size) {
        return PageResponseFactory.fromList(dossiers(email), page, size);
    }

    @Transactional(readOnly = true)
    public PageResponse<AffectationResponse> demandesPage(String email, int page, int size) {
        return PageResponseFactory.fromList(demandes(email), page, size);
    }

    private User patientConnecte(String email) {
        User user = users.findByEmailAndDeletedAtIsNullAndIsActiveTrue(email);
        if (user == null || user.getRole() != Role.PATIENT || user.getPatient() == null) {
            throw new AccessDeniedException("Un compte patient actif est requis.");
        }
        return user;
    }


}
