package com.OS.ClinicOs.dossiermedical.services;

import com.OS.ClinicOs.dossiermedical.dto.*;
import com.OS.ClinicOs.dossiermedical.entity.*;
import com.OS.ClinicOs.dossiermedical.entity.Enum.StatutAffectation;
import com.OS.ClinicOs.dossiermedical.repository.*;
import com.OS.ClinicOs.renezvous.repository.RendezvousRepository;
import com.OS.ClinicOs.notification.services.NotificationService;
import com.OS.ClinicOs.notification.entity.Enum.TypeNotification;
import com.OS.ClinicOs.shared.exception.exception_per.*;
import com.OS.ClinicOs.user.entity.Enum.Role;
import com.OS.ClinicOs.user.entity.User;
import com.OS.ClinicOs.user.repository.UserRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.UUID;

@Service
public class DossierAffectationService {
    private final UserRepository users;
    private final RendezvousRepository rendezvous;
    private final DossiermedicalRepository dossiers;
    private final DossierAffectationRepository demandes;
    private final ApplicationEventPublisher events;
    private final NotificationService notifications;

    public DossierAffectationService(UserRepository users, RendezvousRepository rendezvous,
            DossiermedicalRepository dossiers, DossierAffectationRepository demandes,
            ApplicationEventPublisher events, NotificationService notifications) {
        this.users = users;
        this.rendezvous = rendezvous;
        this.dossiers = dossiers;
        this.demandes = demandes;
        this.events = events;
        this.notifications = notifications;
    }



    @Transactional
    public AffectationResponse creer(String emailMedecin, DossieMedicaleRequest request) {
        User auteur = medecinConnecte(emailMedecin);
        if (request.email_patient() == null || request.email_patient().isBlank()
                || request.id_rendezvous() == null) {
            throw new RegleMetierException("L'email du patient et le rendez-vous sont obligatoires.");
        }
        User patient = users.findByEmailIgnoreCaseAndDeletedAtIsNullAndIsActiveTrue(request.email_patient().trim());
        if (patient == null || patient.getRole() != Role.PATIENT || patient.getPatient() == null) {
            throw new RegleMetierException("Aucun compte patient actif avec cet email.");
        }
        var consultation = rendezvous.findLockedForDossier(request.id_rendezvous())
                .orElseThrow(() -> new RessourceNotFoundException("Rendez-vous introuvable."));
        if (consultation.getMedecin() == null
                || !auteur.getMedecin().getId().equals(consultation.getMedecin().getId())) {
            throw new AccessDeniedException("Ce rendez-vous ne vous appartient pas.");
        }
        if (consultation.getPatient() == null
                || !patient.getPatient().getId().equals(consultation.getPatient().getId())) {
            throw new RegleMetierException("Cet email ne correspond pas au patient du rendez-vous.");
        }
        var existant = dossiers.findByRendezvous_Id(consultation.getId());
        if (existant.isPresent()) {
            return demandes.findByDossier_Id(existant.get().getId())
                    .map(AffectationResponse::from)
                    .orElseThrow(() -> new RegleMetierException("Un dossier existe deja pour ce rendez-vous."));
        }
        Dossier_medical dossier = dossiers.save(Dossier_medical.builder()
                .diagnostic(request.diagnostique()).observation(request.observation())
                .traitement(request.traitement()).date_consultation(request.date_consultation())
                .medecin(auteur.getMedecin()).rendezvous(consultation).build());
        DossierAffectation demande = demandes.save(DossierAffectation.builder()
                .dossier(dossier).destinataire(patient.getPatient()).build());
        var cabinet = auteur.getMedecin().getCabinet();
        notifications.createForRecipient(patient, cabinet,
                TypeNotification.ACTIVITE_MEDECIN, "Dossier medical a confirmer",
                "Le Dr " + AffectationResponse.from(demande).medecin()
                        + " vous propose un dossier medical. Consultez vos demandes pour accepter ou refuser le rattachement.");
        if (cabinet != null && cabinet.getAdmin() != null) {
            notifications.createForRecipient(cabinet.getAdmin(), cabinet,
                    TypeNotification.ACTIVITE_MEDECIN, "Nouveau dossier medical",
                    "Un dossier a ete cree. Le rattachement au patient attend sa validation.");
        }
        publierEmail(demande);
        return AffectationResponse.from(demande);
    }

    @Transactional(readOnly = true)
    public List<AffectationResponse> lister(String emailMedecin) {
        return demandes.findAllByDossier_Medecin_IdOrderByCreatedAtDesc(
                medecinConnecte(emailMedecin).getMedecin().getId())
                .stream().map(AffectationResponse::from).toList();
    }

    @Transactional
    public void renvoyerEmail(String emailMedecin, UUID demandeId) {
        User auteur = medecinConnecte(emailMedecin);
        DossierAffectation demande = demandes.findLockedById(demandeId)
                .orElseThrow(() -> new RessourceNotFoundException("Demande introuvable."));
        if (!auteur.getMedecin().getId().equals(demande.getDossier().getMedecin().getId())) {
            throw new AccessDeniedException("Cette demande ne vous appartient pas.");
        }
        if (demande.getStatut() != StatutAffectation.EN_ATTENTE) {
            throw new RegleMetierException("Cette demande a deja ete traitee.");
        }
        publierEmail(demande);
    }

    private User medecinConnecte(String email) {
        User user = users.findByEmailAndDeletedAtIsNullAndIsActiveTrue(email);
        if (user == null || (user.getRole() != Role.ADMIN && user.getRole() != Role.MEDECIN)
                || user.getMedecin() == null) {
            throw new AccessDeniedException("Un profil medecin actif est requis.");
        }
        return user;
    }

    private void publierEmail(DossierAffectation demande) {
        events.publishEvent(new AffectationEmailEvent(demande.getId(),
                demande.getDestinataire().getUser().getEmail(),
                AffectationResponse.from(demande).medecin(), demande.getDossier().getMedecin().getCabinet()));
    }


}
