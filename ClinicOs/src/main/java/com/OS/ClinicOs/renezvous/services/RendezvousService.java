package com.OS.ClinicOs.renezvous.services;


import com.OS.ClinicOs.audit.Infra.Entity.Enum.Action;
import com.OS.ClinicOs.audit.annotation.Audit;
import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.cabinet.repository.CabinetRepository;
import com.OS.ClinicOs.medecin.entity.Medecin;
import com.OS.ClinicOs.medecin.repository.MedecinRepository;
import com.OS.ClinicOs.notification.entity.Enum.TypeNotification;
import com.OS.ClinicOs.notification.services.NotificationService;
import com.OS.ClinicOs.patient.entity.Patient;
import com.OS.ClinicOs.patient.repository.PatientRepository;
import com.OS.ClinicOs.planning.entity.Disponibilite_Medcin;
import com.OS.ClinicOs.planning.entity.Enum.Week_Day;
import com.OS.ClinicOs.planning.entity.Indisponibilite;
import com.OS.ClinicOs.planning.repository.DisponibiliteRepository;
import com.OS.ClinicOs.planning.repository.Indesponibilitrepository;
import com.OS.ClinicOs.renezvous.entity.Enum.Status_RendezVous;
import com.OS.ClinicOs.renezvous.entity.Rendezvous;
import com.OS.ClinicOs.renezvous.repository.RendezvousRepository;
import com.OS.ClinicOs.renezvous.dto.CreneauDisponibiliteResponse;
import com.OS.ClinicOs.renezvous.dto.RendezvousRequest;
import com.OS.ClinicOs.renezvous.dto.RendezvousResponse;
import com.OS.ClinicOs.renezvous.dto.RendezvousUpdateRequest;
import com.OS.ClinicOs.secretaire.repository.SecretaireRepository;
import com.OS.ClinicOs.shared.dto.PageResponse;
import com.OS.ClinicOs.shared.exception.exception_per.PersonnelleException;
import com.OS.ClinicOs.shared.exception.exception_per.RendezvousDansLePasseException;
import com.OS.ClinicOs.shared.exception.exception_per.RendezvousDejaReserveException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.shared.pagination.PageResponseFactory;
import com.OS.ClinicOs.user.entity.Enum.Role;
import com.OS.ClinicOs.user.entity.User;
import com.OS.ClinicOs.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class RendezvousService {

    private static final Logger log = LoggerFactory.getLogger(RendezvousService.class);

    private final RendezvousRepository rendezvousrepository;
    private final MedecinRepository medecinRepository;
    private final UserRepository userrepository;
    private final PatientRepository patientrepository;
    private final DisponibiliteRepository disponibiliteRepository;
    private final Indesponibilitrepository indesponibilitrepository;
    private final CabinetRepository cabinetRepository;
    private final SecretaireRepository secretaireRepository;
    private final NotificationService notificationService;

    public RendezvousService(
            RendezvousRepository rendezvousrepository,
            MedecinRepository medecinrepository,
            UserRepository userrepository,
            PatientRepository patientRepository,
            DisponibiliteRepository disponibiliteRepository,
            Indesponibilitrepository indesponibilitrepository,
            CabinetRepository cabinetRepository,
            SecretaireRepository secretaireRepository,
            NotificationService notificationService
    ) {
        this.medecinRepository = medecinrepository;
        this.rendezvousrepository = rendezvousrepository;
        this.userrepository = userrepository;
        this.patientrepository = patientRepository;
        this.disponibiliteRepository = disponibiliteRepository;
        this.indesponibilitrepository = indesponibilitrepository;
        this.cabinetRepository = cabinetRepository;
        this.secretaireRepository = secretaireRepository;
        this.notificationService = notificationService;
    }

    // =====================================================================
    // Création d'un rendez-vous par la secrétaire (pour un patient)
    // =====================================================================

    /**
     * Cree un rendez-vous pour un patient au nom de la secretaire connectee.
     * Verifie : existence patient/medecin, creneau non passe, plage valide et libre.
     * Notifie le medecin concernee et le patient (si compte lie).
     *
     * @param creePar utilisateur (secretaire) a l'origine de la creation
     * @param request identifiants patient/medecin + creneau souhaite
     * @return le rendez-vous cree, au statut EN_ATTENTE
     */


    @Transactional
    @Audit(operation = Action.CREATE, description = "Creation d'un rendezvous par la secretaire")
    public RendezvousResponse createRendezvousParSecretaire(User creePar, RendezvousRequest request) {
        Patient patient = patientrepository.findById(request.id_patient())
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Patient introuvable avec l'id : " + request.id_patient()
                ));

        Medecin medecin = medecinRepository.findById(request.id_medecin())
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Medecin introuvable avec l'id : " + request.id_medecin()
                ));

        // La secretaire ne peut creer un rendez-vous que pour un medecin de son cabinet
        verifierMedecinDuCabinetSecretaire(creePar, medecin);

        // Refuse les creneaux dans le passe (validation front contournable)
        verifierPasDansLePasse(request.date_rendezvous(), request.heur_debut());

        verifierCreneauDisponible(medecin, request.date_rendezvous(), request.heur_debut(), request.heur_fin());

        Rendezvous rendezvous = Rendezvous.builder()
                .patient(patient)
                .medecin(medecin)
                .creePar(creePar)
                .dateRendezvous(request.date_rendezvous())
                .heureDebut(request.heur_debut())
                .heureFin(request.heur_fin())
                .status(Status_RendezVous.EN_ATTENTE)
                .motif(request.motif())
                .build();

        Rendezvous saved = rendezvousrepository.save(rendezvous);

        // Notifications : le medecin est prevenu du nouveau rendez-vous,
        // le patient est informe qu'un rendez-vous a ete cree pour lui.
        notifierUtilisateur(
                medecin.getUser(),
                medecin.getCabinet(),
                TypeNotification.RDV_CREE,
                "Nouveau rendez-vous",
                "Nouveau rendez-vous pour " + nomPatient(saved)
                        + " " + descriptionCreneau(saved.getDateRendezvous(), saved.getHeureDebut(), saved.getHeureFin()) + "."
        );
        notifierUtilisateur(
                patient.getUser(),
                medecin.getCabinet(),
                TypeNotification.RDV_CREE,
                "Rendez-vous cree pour vous",
                "Un rendez-vous a ete cree pour vous par le cabinet "
                        + descriptionCreneau(saved.getDateRendezvous(), saved.getHeureDebut(), saved.getHeureFin()) + "."
        );

        return mapToResponse(saved);
    }

    /**
     * Verifie que le medecin cible appartient bien au cabinet de la secretaire
     * a l'origine de la creation du rendez-vous.
     *
     * @param secretaireUser utilisateur (secretaire) connecte
     * @param medecin        medecin cible du rendez-vous
     */
    private void verifierMedecinDuCabinetSecretaire(User secretaireUser, Medecin medecin) {
        UUID cabinetSecretaire = secretaireRepository.findByUser_Email(secretaireUser.getEmail())
                .map(s -> s.getCabinet() != null ? s.getCabinet().getId() : null)
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Aucun cabinet associe a ce compte secretaire"
                ));

        if (medecin.getCabinet() == null
                || !medecin.getCabinet().getId().equals(cabinetSecretaire)) {
            throw new PersonnelleException("Ce medecin ne fait pas partie de votre cabinet.");
        }
    }

    // =====================================================================
    // Création d'un rendez-vous par le patient connecté (compte)
    // =====================================================================

    /**
     * Cree un rendez-vous pour le patient connecte.
     * Verifie : profil patient lie au compte, existence du medecin,
     * creneau non passe, plage valide et libre. Notifie le medecin concernee.
     *
     * @param patientUser compte utilisateur du patient connecte
     * @param request     medecin cible + creneau souhaite
     * @return le rendez-vous cree, au statut EN_ATTENTE
     */
    @Transactional
    @Audit(operation = Action.CREATE, description = "Creation d'un rendezvous par le patient")
    public RendezvousResponse createRendezvousParPatient(User patientUser, RendezvousRequest request) {
        Patient patient = patientrepository.findByUser_EmailAndDeletedAtIsNull(patientUser.getEmail())
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Aucun profil patient associe au compte : " + patientUser.getEmail()
                ));

        Medecin medecin = medecinRepository.findById(request.id_medecin())
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Medecin introuvable avec l'id : " + request.id_medecin()
                ));

        // Refuse les creneaux dans le passe (validation front contournable)
        verifierPasDansLePasse(request.date_rendezvous(), request.heur_debut());

        verifierCreneauDisponible(medecin, request.date_rendezvous(), request.heur_debut(), request.heur_fin());

        Rendezvous rendezvous = Rendezvous.builder()
                .patient(patient)
                .medecin(medecin)
                .creePar(patientUser)
                .dateRendezvous(request.date_rendezvous())
                .heureDebut(request.heur_debut())
                .heureFin(request.heur_fin())
                .status(Status_RendezVous.EN_ATTENTE)
                .motif(request.motif())
                .build();

        Rendezvous saved = rendezvousrepository.save(rendezvous);

        // Notification au medecin : une nouvelle demande de rendez-vous est arrivee
        notifierUtilisateur(
                medecin.getUser(),
                medecin.getCabinet(),
                TypeNotification.RDV_CREE,
                "Nouveau rendez-vous",
                "Nouveau rendez-vous pour " + nomPatient(saved)
                        + " " + descriptionCreneau(saved.getDateRendezvous(), saved.getHeureDebut(), saved.getHeureFin()) + "."
        );

        return mapToResponse(saved);
    }

    // =====================================================================
    // Annulation d'un rendez-vous par le patient proprietaire
    // =====================================================================

    /**
     * Annule un rendez-vous appartenant au patient connecte.
     * Regles metier : le rendez-vous doit appartenir au patient, etre dans le
     * futur et au statut EN_ATTENTE ou CONFIRME. Le medecin concernee est notifie.
     *
     * @param patientUser compte utilisateur du patient connecte
     * @param id          identifiant du rendez-vous a annuler
     * @return le rendez-vous passe au statut ANNULE
     */

    @Transactional
    @Audit(operation = Action.UPDATE, description = "Annulation d'un rendezvous par le patient")
    public RendezvousResponse annulerRdvParPatient(User patientUser, UUID id) {
        Rendezvous rdv = trouverRendezVous(id);

        // Verifie que le rendez-vous appartient bien au patient connecte
        verifierRdvDuPatient(patientUser, rdv);

        // Verifie que le rendez-vous peut encore etre annule (statut + non passe)
        verifierRdvModifiableParPatient(rdv, "annule");

        rdv.setStatus(Status_RendezVous.ANNULE);
        Rendezvous saved = rendezvousrepository.save(rdv);

        // Notification au medecin : le patient a annule son rendez-vous
        notifierUtilisateur(
                medecinUser(rdv),
                cabinetDuRdv(rdv),
                TypeNotification.ANNULATION,
                "Rendez-vous annule",
                "Le patient " + nomPatient(rdv) + " a annule son rendez-vous "
                        + descriptionCreneau(rdv.getDateRendezvous(), rdv.getHeureDebut(), rdv.getHeureFin()) + "."
        );

        return mapToResponse(saved);
    }

    // =====================================================================
    // Report (modification date/heure) d'un rendez-vous par le patient
    // =====================================================================

    /**
     * Reporte un rendez-vous appartenant au patient connecte vers un nouveau creneau.
     * Regles metier : rendez-vous du patient, dans le futur, statut EN_ATTENTE ou
     * CONFIRME ; nouveau creneau non passe, valide dans le planning du medecin et
     * libre (le rendez-vous en cours est exclu du controle d'occupation).
     * Apres report, le rendez-vous repasse en EN_ATTENTE et le medecin est notifie.
     *
     * @param patientUser compte utilisateur du patient connecte
     * @param id          identifiant du rendez-vous a reporter
     * @param request     nouvelle date, heures et motif optionnel
     * @return le rendez-vous mis a jour
     */

    @Transactional
    @Audit(operation = Action.UPDATE, description = "Report d'un rendezvous par le patient")
    public RendezvousResponse modifierRdvParPatient(User patientUser, UUID id, RendezvousUpdateRequest request) {
        Rendezvous rdv = trouverRendezVous(id);

        // Verifie que le rendez-vous appartient bien au patient connecte
        verifierRdvDuPatient(patientUser, rdv);

        // Verifie que le rendez-vous peut encore etre reporte (statut + non passe)
        verifierRdvModifiableParPatient(rdv, "reporte");

        Medecin medecin = rdv.getMedecin();
        if (medecin == null) {
            throw new PersonnelleException("Ce rendezvous n'a pas de medecin associe ");
        }

        // Refuse les creneaux dans le passe puis verifie la disponibilite
        // du nouveau creneau (en excluant ce rendez-vous du controle d'occupation)
        verifierPasDansLePasse(request.date_rendezvous(), request.heur_debut());
        verifierCreneauDisponible(
                medecin,
                request.date_rendezvous(),
                request.heur_debut(),
                request.heur_fin(),
                rdv.getId()
        );

        // Conserve l'ancien creneau pour le message de notification
        LocalDate ancienneDate = rdv.getDateRendezvous();
        LocalTime ancienneHeure = rdv.getHeureDebut();

        rdv.setDateRendezvous(request.date_rendezvous());
        rdv.setHeureDebut(request.heur_debut());
        rdv.setHeureFin(request.heur_fin());
        if (request.motif() != null && !request.motif().isBlank()) {
            rdv.setMotif(request.motif().trim());
        }
        // Le nouveau creneau doit etre re-valide par le cabinet
        rdv.setStatus(Status_RendezVous.EN_ATTENTE);

        Rendezvous saved = rendezvousrepository.save(rdv);

        // Notification au medecin : le patient a reporte son rendez-vous
        notifierUtilisateur(
                medecin.getUser(),
                medecin.getCabinet(),
                TypeNotification.RDV_REPORTE,
                "Rendez-vous reporte",
                "Le patient " + nomPatient(saved) + " a reporte son rendez-vous du "
                        + ancienneDate + " " + formaterHeure(ancienneHeure) + " au "
                        + saved.getDateRendezvous() + " " + formaterHeure(saved.getHeureDebut()) + "."
        );

        return mapToResponse(saved);
    }

    // =====================================================================
    // Vérification de la disponibilité d'un créneau précis
    // =====================================================================

    public boolean estCreneauLibre(UUID medecinId, LocalDate date, LocalTime heureDebut, LocalTime heureFin) {
        Medecin medecin = getMedecin(medecinId);
        return !estCreneauOccupe(medecin, date, heureDebut, heureFin);
    }

    // =====================================================================
    // Liste des créneaux libres / réservés d'un médecin pour une date
    // =====================================================================

    @Audit(operation = Action.READ, description = "Consultation des creneaux libres et reserves d'un medecin")
    public List<CreneauDisponibiliteResponse> getCreneauxDuMedecin(UUID medecinId, LocalDate date) {
        Medecin medecin = getMedecin(medecinId);

        List<Disponibilite_Medcin> plages = disponibiliteRepository
                .findByMedecin_IdAndJoursemaine(medecin.getId(), convertirEnJour(date));

        List<CreneauDisponibiliteResponse> resultat = new ArrayList<>();

        for (Disponibilite_Medcin plage : plages) {
            if (Boolean.FALSE.equals(plage.getActif())) {
                continue;
            }

            int duree = plage.getDure_creneau() > 0 ? plage.getDure_creneau() : 30;
            LocalTime debut = plage.getHeur_debut();
            LocalTime fin = plage.getHeur_fin();

            while (debut.isBefore(fin)) {
                LocalTime finCreneau = debut.plusMinutes(duree);
                if (finCreneau.isAfter(fin)) {
                    finCreneau = fin;
                }

                boolean dansPause = estDansPause(debut, finCreneau, plage);

                boolean occupe = false;
                if (!dansPause) {
                    occupe = estCreneauOccupe(medecin, date, debut, finCreneau);
                }

                resultat.add(new CreneauDisponibiliteResponse(
                        debut,
                        finCreneau,
                        !dansPause && !occupe
                ));

                debut = finCreneau;
            }
        }

        return resultat;
    }

    // =====================================================================
    // Recuperation des rendez-vous
    // =====================================================================

    @Transactional
    public List<Rendezvous> getALlRendezVousCabinet(UUID medecin_id) {
        Medecin medecin = medecinRepository.findById(medecin_id)
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Medecin introuvable avec l'id : " + medecin_id
                ));

        return rendezvousrepository.findAllByMedecin(medecin);
    }

    // =====================================================================
    // Rendez-vous du cabinet (admin-cabinet connecté)
    // =====================================================================

    @Audit(operation = Action.READ, description = "Listing des rendezvous du cabinet par l'admin")
    public List<RendezvousResponse> getRdvDuCabinetParAdmin(User adminUser, UUID cabinetId) {
        Cabinet cabinet = getCabinet(adminUser, cabinetId);
        return mapToListe(rendezvousrepository.findAllByMedecin_Cabinet_Id(cabinet.getId()));
    }

    // =====================================================================
    // Rendez-vous du cabinet (secrétaire connectée)
    // =====================================================================

    @Audit(operation = Action.READ, description = "Listing des rendezvous du cabinet par la secretaire")
    public List<RendezvousResponse> getRdvDuCabinetParSecretaire(User secretaireUser) {
        Cabinet cabinet = secretaireRepository.findByUser_Email(secretaireUser.getEmail())
                .map(sc -> sc.getCabinet())
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Aucun cabinet associe a ce compte secretaire"
                ));
        return mapToListe(rendezvousrepository.findAllByMedecin_Cabinet_Id(cabinet.getId()));
    }

    // =====================================================================
    // Rendez-vous du médecin connecté
    // =====================================================================

    @Audit(operation = Action.READ, description = "Listing des rendezvous du medecin connecte")
    public List<RendezvousResponse> getRdvDeMonCabinetParMedecin(Medecin medecin) {
        return mapToListe(rendezvousrepository.findAllByMedecin(medecin));
    }

    // =====================================================================
    // Rendez-vous du patient connecté
    // =====================================================================

    @Audit(operation = Action.READ, description = "Listing des rendezvous du patient connecte")
    public List<RendezvousResponse> getRdvParPatient(Patient patient) {
        return mapToListe(rendezvousrepository.findAllByPatient(patient));
    }

    @Audit(operation = Action.READ, description = "Listing pagine des rendezvous du cabinet par l'admin")
    public PageResponse<RendezvousResponse> getRdvDuCabinetParAdminPage(
            User adminUser, UUID cabinetId, int page, int size) {
        return PageResponseFactory.fromList(getRdvDuCabinetParAdmin(adminUser, cabinetId), page, size);
    }

    @Audit(operation = Action.READ, description = "Listing pagine des rendezvous du cabinet par la secretaire")
    public PageResponse<RendezvousResponse> getRdvDuCabinetParSecretairePage(
            User secretaireUser, int page, int size) {
        return PageResponseFactory.fromList(getRdvDuCabinetParSecretaire(secretaireUser), page, size);
    }

    @Audit(operation = Action.READ, description = "Listing pagine des rendezvous du medecin connecte")
    public PageResponse<RendezvousResponse> getRdvDeMonCabinetParMedecinPage(
            Medecin medecin, int page, int size) {
        return PageResponseFactory.fromList(getRdvDeMonCabinetParMedecin(medecin), page, size);
    }

    @Audit(operation = Action.READ, description = "Listing pagine des rendezvous du patient connecte")
    public PageResponse<RendezvousResponse> getRdvParPatientPage(
            Patient patient, int page, int size) {
        return PageResponseFactory.fromList(getRdvParPatient(patient), page, size);
    }

    // =====================================================================
    // Actions sur un rendez-vous (scoping par rôle)
    // =====================================================================

    @Transactional
    @Audit(operation = Action.UPDATE, description = "Confirmation d'un rendezvous")
    public RendezvousResponse confirmerRendezVous(User acteur, UUID id) {
        return changerStatut(acteur, id, Status_RendezVous.CONFIRME);
    }

    @Transactional
    @Audit(operation = Action.UPDATE, description = "Annulation d'un rendezvous")
    public RendezvousResponse annulerRendezVous(User acteur, UUID id) {
        return changerStatut(acteur, id, Status_RendezVous.ANNULE);
    }

    @Transactional
    @Audit(operation = Action.UPDATE, description = "Cloture d'un rendezvous")
    public RendezvousResponse terminerRendezVous(User acteur, UUID id) {
        return changerStatut(acteur, id, Status_RendezVous.TERMINE);
    }

    @Transactional
    @Audit(operation = Action.UPDATE, description = "Marquer un patient comme absent")
    public RendezvousResponse marquerAbsent(User acteur, UUID id) {
        return changerStatut(acteur, id, Status_RendezVous.ABSENT);
    }

    @Transactional
    @Audit(operation = Action.UPDATE, description = "Remise en attente d'un rendezvous")
    public RendezvousResponse remettreEnAttente(User acteur, UUID id) {
        return changerStatut(acteur, id, Status_RendezVous.EN_ATTENTE);
    }

    /**
     * Change le statut d'un rendez-vous apres controle d'acces par role.
     * Notifie le patient lorsque son rendez-vous est confirme ou annule.
     *
     * @param acteur         utilisateur (admin, secretaire ou medecin) a l'origine du changement
     * @param id             identifiant du rendez-vous
     * @param nouveauStatut  statut cible
     * @return le rendez-vous mis a jour
     */
    private RendezvousResponse changerStatut(User acteur, UUID id, Status_RendezVous nouveauStatut) {
        Rendezvous rdv = trouverRendezVous(id);

        verifierAccesRdv(acteur, rdv);

        rdv.setStatus(nouveauStatut);
        Rendezvous saved = rendezvousrepository.save(rdv);

        // Notification au patient quand le cabinet confirme ou annule son rendez-vous
        if (nouveauStatut == Status_RendezVous.CONFIRME) {
            notifierUtilisateur(
                    patientUser(rdv),
                    cabinetDuRdv(rdv),
                    TypeNotification.RDV_CONFIRMATION,
                    "Rendez-vous confirme",
                    "Votre rendez-vous " + descriptionCreneau(
                            saved.getDateRendezvous(), saved.getHeureDebut(), saved.getHeureFin()
                    ) + " est confirme."
            );
        } else if (nouveauStatut == Status_RendezVous.ANNULE) {
            notifierUtilisateur(
                    patientUser(rdv),
                    cabinetDuRdv(rdv),
                    TypeNotification.ANNULATION,
                    "Rendez-vous annule",
                    "Votre rendez-vous " + descriptionCreneau(
                            saved.getDateRendezvous(), saved.getHeureDebut(), saved.getHeureFin()
                    ) + " a ete annule par le cabinet."
            );
        }

        return mapToResponse(saved);
    }

    private void verifierAccesRdv(User acteur, Rendezvous rdv) {
        if (acteur == null) {
            throw new PersonnelleException("Aucun utilisateur authentifie ");
        }

        if (Role.ADMIN.equals(acteur.getRole())) {
            if (rdv.getMedecin() == null || rdv.getMedecin().getCabinet() == null) {
                throw new PersonnelleException("Ce rendezvous n'a pas de medecin associe ");
            }
            Cabinet cabinet = cabinetRepository.findById(rdv.getMedecin().getCabinet().getId())
                    .orElseThrow(() -> new RessourceNotFoundException("Cabinet introuvable"));
            if (cabinet.getAdmin() == null
                    || !cabinet.getAdmin().getId().equals(acteur.getId())) {
                throw new PersonnelleException("Ce rendezvous ne fait pas partie de votre cabinet ");
            }
            return;
        }

        if (Role.MEDECIN.equals(acteur.getRole())) {
            Medecin medecin = acteur.getMedecin();
            if (medecin == null || !medecin.getId().equals(rdv.getMedecin().getId())) {
                throw new PersonnelleException("Ce rendezvous ne vous appartient pas ");
            }
            return;
        }

        if (Role.SECRETAIRE.equals(acteur.getRole())) {
            Cabinet cabinetSecretaire = secretaireRepository.findByUser_Email(acteur.getEmail())
                    .map(sc -> sc.getCabinet())
                    .orElseThrow(() -> new RessourceNotFoundException(
                            "Aucun cabinet associe a ce compte secretaire"
                    ));
            if (rdv.getMedecin() == null || rdv.getMedecin().getCabinet() == null) {
                throw new PersonnelleException("Ce rendezvous n'a pas de medecin associe ");
            }
            Cabinet cabinetMedecin = cabinetRepository
                    .findById(rdv.getMedecin().getCabinet().getId())
                    .orElseThrow(() -> new RessourceNotFoundException("Cabinet introuvable"));
            if (!cabinetSecretaire.getId().equals(cabinetMedecin.getId())) {
                throw new PersonnelleException("Ce rendezvous ne fait pas partie de votre cabinet ");
            }
            return;
        }

        throw new PersonnelleException("Action non autorisee sur ce rendezvous ");
    }

    private Cabinet getCabinet(User adminUser, UUID cabinetId) {
        Cabinet cabinet = cabinetRepository.findById(cabinetId)
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Cabinet introuvable avec l'id : " + cabinetId
                ));
        if (cabinet.getAdmin() == null || !cabinet.getAdmin().getId().equals(adminUser.getId())) {
            throw new PersonnelleException("Ce cabinet ne vous appartient pas ");
        }
        return cabinet;
    }

    private List<RendezvousResponse> mapToListe(List<Rendezvous> list) {
        return list.stream().map(this::mapToResponse).toList();
    }

    // =====================================================================
    // Méthodes privées
    // =====================================================================

    private Medecin getMedecin(UUID medecinId) {
        return medecinRepository.findById(medecinId)
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Medecin introuvable avec l'id : " + medecinId
                ));
    }

    /**
     * Charge un rendez-vous par son identifiant ou leve une exception 404.
     *
     * @param id identifiant du rendez-vous
     */
    private Rendezvous trouverRendezVous(UUID id) {
        return rendezvousrepository.findById(id)
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Rendezvous introuvable avec l'id : " + id
                ));
    }

    /**
     * Verifie que le rendez-vous appartient bien au patient connecte.
     * Toute tentative d'acces a un rendez-vous d'un autre patient est refusee.
     *
     * @param patientUser compte utilisateur du patient connecte
     * @param rdv         rendez-vous a controler
     */
    private void verifierRdvDuPatient(User patientUser, Rendezvous rdv) {
        if (patientUser == null
                || rdv.getPatient() == null
                || rdv.getPatient().getUser() == null
                || !rdv.getPatient().getUser().getId().equals(patientUser.getId())) {
            throw new PersonnelleException("Ce rendezvous ne vous appartient pas ");
        }
    }

    /**
     * Verifie qu'un rendez-vous peut encore etre annule ou reporte par le patient :
     * statut EN_ATTENTE ou CONFIRME, et creneau de debut non passe.
     *
     * @param rdv    rendez-vous concerne
     * @param action verbe utilise dans le message d'erreur ("annule", "reporte")
     */
    private void verifierRdvModifiableParPatient(Rendezvous rdv, String action) {
        if (rdv.getStatus() != Status_RendezVous.EN_ATTENTE
                && rdv.getStatus() != Status_RendezVous.CONFIRME) {
            throw new PersonnelleException("Ce rendez-vous ne peut plus etre " + action + " ");
        }
        if (rdv.getDateRendezvous() != null && rdv.getHeureDebut() != null
                && LocalDateTime.of(rdv.getDateRendezvous(), rdv.getHeureDebut())
                .isBefore(LocalDateTime.now())) {
            throw new PersonnelleException("Un rendez-vous passe ne peut plus etre " + action + " ");
        }
    }

    /**
     * Refuse toute creation ou report dont le debut du creneau est deja passe.
     * Complete la validation front (champ date min) qui reste contournable via l'API.
     *
     * @param date       date du rendez-vous souhaite
     * @param heureDebut heure de debut souhaitee
     */
    private void verifierPasDansLePasse(LocalDate date, LocalTime heureDebut) {
        if (date == null || heureDebut == null) {
            throw new PersonnelleException("La date et l'heure du rendez-vous sont obligatoires ");
        }
        if (LocalDateTime.of(date, heureDebut).isBefore(LocalDateTime.now())) {
            throw new RendezvousDansLePasseException(
                    "Impossible de reserver un rendez-vous dans le passe "
            );
        }
    }

    /**
     * Envoie une notification in-app a un destinataire.
     * Ne bloque jamais la gestion du rendez-vous : une erreur d'envoi est
     * journalisee puis ignoree (destinataire absent ou probleme technique).
     *
     * @param destinataire utilisateur a notifier (peut etre null : envoi ignore)
     * @param cabinet      cabinet de rattachement de la notification
     * @param type         type de notification
     * @param titre        titre court affiche dans la cloche
     * @param message      message detaille
     */
    private void notifierUtilisateur(
            User destinataire,
            Cabinet cabinet,
            TypeNotification type,
            String titre,
            String message
    ) {
        try {
            notificationService.createForRecipient(destinataire, cabinet, type, titre, message);
        } catch (RuntimeException e) {
            log.warn("Echec de creation de la notification de rendez-vous", e);
        }
    }

    /**
     * Nom lisible du patient d'un rendez-vous (fallback "un patient").
     */
    private String nomPatient(Rendezvous rdv) {
        String nom = patientUser(rdv) != null ? patientUser(rdv).getName() : null;
        return nom != null && !nom.isBlank() ? nom : "un patient";
    }

    /**
     * Compte utilisateur du patient d'un rendez-vous (null si pas de compte lie).
     */
    private User patientUser(Rendezvous rdv) {
        return rdv.getPatient() != null ? rdv.getPatient().getUser() : null;
    }

    /**
     * Compte utilisateur du medecin d'un rendez-vous (null si pas de compte lie).
     */
    private User medecinUser(Rendezvous rdv) {
        return rdv.getMedecin() != null ? rdv.getMedecin().getUser() : null;
    }

    /**
     * Cabinet du medecin d'un rendez-vous (null si non rattache).
     */
    private Cabinet cabinetDuRdv(Rendezvous rdv) {
        return rdv.getMedecin() != null ? rdv.getMedecin().getCabinet() : null;
    }

    /**
     * Formate une heure en HH:mm pour les messages de notification.
     */
    private String formaterHeure(LocalTime heure) {
        return heure != null ? heure.toString().substring(0, 5) : "--:--";
    }

    /**
     * Description textuelle d'un creneau : "du 2026-05-12 de 09:00 a 09:30".
     */
    private String descriptionCreneau(LocalDate date, LocalTime debut, LocalTime fin) {
        return "du " + date + " de " + formaterHeure(debut) + " a " + formaterHeure(fin);
    }

    /**
     * Verifie qu'un creneau est reservable pour un medecin : heures coherentes,
     * inclusion dans une plage de disponibilite active (pauses exclues),
     * absence d'indisponibilite et absence de rendez-vous deja pris.
     *
     * @param medecin     medecin concerne
     * @param date        date du creneau
     * @param heureDebut  debut du creneau
     * @param heureFin    fin du creneau
     */
    private void verifierCreneauDisponible(Medecin medecin, LocalDate date, LocalTime heureDebut, LocalTime heureFin) {
        verifierCreneauDisponible(medecin, date, heureDebut, heureFin, null);
    }

    /**
     * Variante de verifierCreneauDisponible avec exclusion d'un rendez-vous :
     * utilisee lors du report pour que le rendez-vous en cours de modification
     * ne se bloque pas lui-meme sur son propre creneau.
     *
     * @param idRdvExclu identifiant du rendez-vous a ignorer dans le controle d'occupation (null sinon)
     */
    private void verifierCreneauDisponible(Medecin medecin, LocalDate date, LocalTime heureDebut, LocalTime heureFin, UUID idRdvExclu) {
        if (heureDebut == null || heureFin == null) {
            throw new PersonnelleException("L'heure de debut et l'heure de fin sont obligatoires ");
        }
        if (!heureFin.isAfter(heureDebut)) {
            throw new PersonnelleException("L'heure de fin doit etre apres l'heure de debut ");
        }

        Week_Day jour = convertirEnJour(date);

        List<Disponibilite_Medcin> plages = disponibiliteRepository
                .findByMedecin_IdAndJoursemaine(medecin.getId(), jour);

        boolean plageValide = plages.stream().anyMatch(plage ->
                Boolean.TRUE.equals(plage.getActif())
                        && !heureDebut.isBefore(plage.getHeur_debut())
                        && !heureFin.isAfter(plage.getHeur_fin())
                        && !estDansPause(heureDebut, heureFin, plage));

        if (!plageValide) {
            throw new PersonnelleException(
                    "Le medecin n'est pas disponible le " + jour + " a cette plage horaire "
            );
        }

        if (estCreneauOccupe(medecin, date, heureDebut, heureFin, idRdvExclu)) {
            throw new RendezvousDejaReserveException(
                    "Ce creneau est deja reserve pour ce medecin "
            );
        }
    }

    /**
     * Indique si un creneau est occupe pour un medecin : couvert par une
     * indisponibilite, ou chevauchant un rendez-vous non annule.
     *
     * @param idRdvExclu rendez-vous a ignorer dans le controle (report), null sinon
     */
    private boolean estCreneauOccupe(Medecin medecin, LocalDate date, LocalTime heureDebut, LocalTime heureFin) {
        return estCreneauOccupe(medecin, date, heureDebut, heureFin, null);
    }

    /**
     * Variante de estCreneauOccupe avec exclusion d'un rendez-vous existant.
     */
    private boolean estCreneauOccupe(Medecin medecin, LocalDate date, LocalTime heureDebut, LocalTime heureFin, UUID idRdvExclu) {
        boolean indisponible = indesponibilitrepository.findByMedecin_Id(medecin.getId()).stream()
                .anyMatch(ind -> recouvre(ind, date, heureDebut, heureFin));

        if (indisponible) {
            return true;
        }

        LocalTime debut = heureDebut != null ? heureDebut : LocalTime.MIN;
        LocalTime fin = heureFin != null ? heureFin : LocalTime.MIN;

        return rendezvousrepository.findAllByDateRendezvous(date).stream()
                .filter(rdv -> idRdvExclu == null || !rdv.getId().equals(idRdvExclu))
                .filter(rdv -> rdv.getMedecin() != null
                        && medecin.getId().equals(rdv.getMedecin().getId()))
                .filter(rdv -> rdv.getStatus() != Status_RendezVous.ANNULE)
                .anyMatch(rdv ->
                        (rdv.getHeureDebut() != null && rdv.getHeureFin() != null)
                                && rdv.getHeureDebut().isBefore(fin)
                                && rdv.getHeureFin().isAfter(debut));
    }

    private boolean recouvre(Indisponibilite ind, LocalDate date, LocalTime heureDebut, LocalTime heureFin) {
        if (ind.getDate_debut() == null || ind.getDate_fin() == null) {
            return false;
        }

        LocalDateTime debutPause = ind.getDate_debut();
        LocalDateTime finPause = ind.getDate_fin();
        LocalDateTime debutDemande = LocalDateTime.of(date, heureDebut != null ? heureDebut : LocalTime.MIN);
        LocalDateTime finDemande = LocalDateTime.of(date, heureFin != null ? heureFin : LocalTime.MAX);

        return debutDemande.isBefore(finPause) && finDemande.isAfter(debutPause);
    }

    private boolean estDansPause(LocalTime debut, LocalTime fin, Disponibilite_Medcin plage) {
        if (plage.getPause_debut() == null || plage.getPause_fin() == null) {
            return false;
        }
        return debut.isBefore(plage.getPause_fin()) && fin.isAfter(plage.getPause_debut());
    }

    private Week_Day convertirEnJour(LocalDate date) {
        DayOfWeek jour = date.getDayOfWeek();
        return switch (jour) {
            case MONDAY -> Week_Day.LUNDI;
            case TUESDAY -> Week_Day.MARDI;
            case WEDNESDAY -> Week_Day.MERCREDI;
            case THURSDAY -> Week_Day.JEUDI;
            case FRIDAY -> Week_Day.VENDREDI;
            case SATURDAY -> Week_Day.SAMEDI;
            case SUNDAY -> Week_Day.DIMANCHE;
        };
    }

    private RendezvousResponse mapToResponse(Rendezvous rdv) {
        return new RendezvousResponse(
                rdv.getId(),
                rdv.getPatient() != null ? rdv.getPatient().getId() : null,
                rdv.getPatient() != null
                        ? rdv.getPatient().getUser() != null
                        ? rdv.getPatient().getUser().getName()
                        : null
                        : null,
                rdv.getMedecin() != null ? rdv.getMedecin().getId() : null,
                rdv.getMedecin() != null ? rdv.getMedecin().getNom() : null,
                rdv.getCreePar() != null ? rdv.getCreePar().getId() : null,
                rdv.getDateRendezvous(),
                rdv.getHeureDebut(),
                rdv.getHeureFin(),
                rdv.getStatus(),
                rdv.getMotif()
        );
    }
}
