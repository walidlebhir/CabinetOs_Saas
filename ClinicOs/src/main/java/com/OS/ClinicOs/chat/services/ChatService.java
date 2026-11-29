package com.OS.ClinicOs.chat.services;

import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.cabinet.repository.CabinetRepository;
import com.OS.ClinicOs.chat.Dto.ConversationResponse;
import com.OS.ClinicOs.chat.Dto.MessagePageResponse;
import com.OS.ClinicOs.chat.Dto.MessageResponse;
import com.OS.ClinicOs.chat.Entity.Conversation;
import com.OS.ClinicOs.chat.Entity.ConversationLecture;
import com.OS.ClinicOs.chat.Entity.Enum.TypeConversation;
import com.OS.ClinicOs.chat.Entity.Message;
import com.OS.ClinicOs.chat.Repository.ConversationLectureRepository;
import com.OS.ClinicOs.chat.Repository.ConversationRepository;
import com.OS.ClinicOs.chat.Repository.MessageRepository;
import com.OS.ClinicOs.medecin.repository.MedecinRepository;
import com.OS.ClinicOs.patient.entity.Patient;
import com.OS.ClinicOs.patient.repository.PatientRepository;
import com.OS.ClinicOs.renezvous.entity.Rendezvous;
import com.OS.ClinicOs.renezvous.repository.RendezvousRepository;
import com.OS.ClinicOs.secretaire.repository.SecretaireRepository;
import com.OS.ClinicOs.shared.exception.exception_per.AccesInterditException;
import com.OS.ClinicOs.shared.exception.exception_per.PersonnelleException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.entity.Enum.Role;
import com.OS.ClinicOs.user.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;

@Service
public class ChatService {

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final ConversationLectureRepository lectureRepository;
    private final PatientRepository patientRepository;
    private final RendezvousRepository rendezvousRepository;
    private final MedecinRepository medecinRepository;
    private final SecretaireRepository secretaireRepository;
    private final CabinetRepository cabinetRepository;

    public ChatService(
            ConversationRepository conversationRepository,
            MessageRepository messageRepository,
            ConversationLectureRepository lectureRepository,
            PatientRepository patientRepository,
            RendezvousRepository rendezvousRepository,
            MedecinRepository medecinRepository,
            SecretaireRepository secretaireRepository,
            CabinetRepository cabinetRepository
    ) {
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.lectureRepository = lectureRepository;
        this.patientRepository = patientRepository;
        this.rendezvousRepository = rendezvousRepository;
        this.medecinRepository = medecinRepository;
        this.secretaireRepository = secretaireRepository;
        this.cabinetRepository = cabinetRepository;
    }

    // =====================================================================
    // Liste des conversations de l'utilisateur connecte
    // =====================================================================

    @Transactional
    public List<ConversationResponse> getConversations(User user, UUID cabinetIdOptionnel) {
        if (user == null || user.getRole() == null) {
            throw new AccesInterditException("Vous n'avez pas acces a la messagerie");
        }
        if (Role.PATIENT.equals(user.getRole())) {
            return getConversationsPatient(user);
        }
        return getConversationsStaff(user, cabinetIdOptionnel);
    }

    // conversations d'un patient : une conversation "medecins" et une "secretaires"
    // pour chaque cabinet ou le patient possede au moins un rendez-vous
    private List<ConversationResponse> getConversationsPatient(User user) {
        Patient patient = patientRepository.findByUser_EmailAndDeletedAtIsNull(user.getEmail())
                .orElseThrow(() -> new RessourceNotFoundException("Profil patient introuvable"));

        List<Rendezvous> rendezVous = rendezvousRepository.findAllByPatient(patient);
        Map<UUID, Cabinet> cabinets = new LinkedHashMap<>();
        for (Rendezvous rdv : rendezVous) {
            if (rdv.getMedecin() != null && rdv.getMedecin().getCabinet() != null) {
                Cabinet cabinet = rdv.getMedecin().getCabinet();
                cabinets.putIfAbsent(cabinet.getId(), cabinet);
            }
        }
        for (Cabinet cabinet : cabinets.values()) {
            recupererOuCreer(cabinet, TypeConversation.PATIENT_MEDECIN, patient);
            recupererOuCreer(cabinet, TypeConversation.PATIENT_SECRETAIRE, patient);
        }

        List<Conversation> conversations = conversationRepository.findByPatient_Id(patient.getId());
        return trierEtMapper(conversations, user, patient);
    }

    // conversations du personnel : canal interne du cabinet + conversations patient
    // visibles selon le role (medecin : patient-medecin, secretaire : patient-secretaire, admin : tout)
    private List<ConversationResponse> getConversationsStaff(User user, UUID cabinetIdOptionnel) {
        Cabinet cabinet = resoudreCabinet(user, cabinetIdOptionnel);
        recupererOuCreerEquipe(cabinet);

        List<Conversation> visibles = conversationRepository.findByCabinet_Id(cabinet.getId())
                .stream()
                .filter(conversation -> conversationVisiblePour(user, conversation))
                .toList();
        return trierEtMapper(visibles, user, null);
    }

    // =====================================================================
    // Historique des messages d'une conversation (pagination)
    // =====================================================================

    @Transactional(readOnly = true)
    public MessagePageResponse getMessages(User user, UUID conversationId, int page, int size) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RessourceNotFoundException("Conversation introuvable"));
        verifierAcces(user, conversation);

        int taille = Math.min(Math.max(size, 1), 100);
        Page<Message> resultat = messageRepository.findByConversation_IdOrderByEnvoyeAtDesc(
                conversationId,
                PageRequest.of(Math.max(page, 0), taille)
        );
        List<Message> messages = new ArrayList<>(resultat.getContent());
        Collections.reverse(messages);

        return new MessagePageResponse(
                messages.stream().map(this::toMessageResponse).toList(),
                resultat.hasNext()
        );
    }

    // =====================================================================
    // Envoi d'un message (persistance)
    // =====================================================================

    @Transactional
    public MessageResponse envoyerMessage(User user, UUID conversationId, String contenu) {
        if (conversationId == null) {
            throw new PersonnelleException("La conversation est obligatoire.");
        }
        if (contenu == null || contenu.isBlank()) {
            throw new PersonnelleException("Le message ne peut pas etre vide.");
        }
        String contenuNettoye = contenu.trim();
        if (contenuNettoye.length() > 2000) {
            throw new PersonnelleException("Le message ne peut pas depasser 2000 caracteres.");
        }

        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RessourceNotFoundException("Conversation introuvable"));
        verifierAcces(user, conversation);

        Message message = Message.builder()
                .conversation(conversation)
                .expediteur(user)
                .contenu(contenuNettoye)
                .build();
        messageRepository.save(message);

        conversation.setDernierMessageAt(LocalDateTime.now());
        conversationRepository.save(conversation);
        enregistrerLecture(user, conversation);

        return toMessageResponse(message);
    }

    // =====================================================================
    // Marquage d'une conversation comme lue
    // =====================================================================

    @Transactional
    public String marquerLue(User user, UUID conversationId) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RessourceNotFoundException("Conversation introuvable"));
        verifierAcces(user, conversation);
        enregistrerLecture(user, conversation);
        return "Conversation marquee comme lue.";
    }

    // =====================================================================
    // Controle d'acces : l'utilisateur doit etre participant de la conversation
    // =====================================================================

    private void verifierAcces(User user, Conversation conversation) {
        if (user == null || user.getRole() == null || conversation == null) {
            throw new AccesInterditException("Vous n'avez pas acces a cette conversation");
        }
        UUID cabinetId = conversation.getCabinet() != null ? conversation.getCabinet().getId() : null;

        if (TypeConversation.EQUIPE.equals(conversation.getType())) {
            if (!estStaffDuCabinet(user, cabinetId)) {
                throw new AccesInterditException("Vous n'avez pas acces a cette conversation");
            }
            return;
        }

        if (estLePatient(user, conversation.getPatient())) {
            return;
        }
        if (Role.ADMIN.equals(user.getRole()) && estAdminDuCabinet(user, cabinetId)) {
            return;
        }
        if (TypeConversation.PATIENT_MEDECIN.equals(conversation.getType())
                && Role.MEDECIN.equals(user.getRole())
                && estMedecinDuCabinet(user, cabinetId)) {
            return;
        }
        if (TypeConversation.PATIENT_SECRETAIRE.equals(conversation.getType())
                && Role.SECRETAIRE.equals(user.getRole())
                && estSecretaireDuCabinet(user, cabinetId)) {
            return;
        }
        throw new AccesInterditException("Vous n'avez pas acces a cette conversation");
    }

    private boolean conversationVisiblePour(User user, Conversation conversation) {
        return switch (user.getRole()) {
            case ADMIN -> true;
            case MEDECIN -> TypeConversation.EQUIPE.equals(conversation.getType())
                    || TypeConversation.PATIENT_MEDECIN.equals(conversation.getType());
            case SECRETAIRE -> TypeConversation.EQUIPE.equals(conversation.getType())
                    || TypeConversation.PATIENT_SECRETAIRE.equals(conversation.getType());
            default -> false;
        };
    }

    private boolean estStaffDuCabinet(User user, UUID cabinetId) {
        return switch (user.getRole()) {
            case ADMIN -> estAdminDuCabinet(user, cabinetId);
            case MEDECIN -> estMedecinDuCabinet(user, cabinetId);
            case SECRETAIRE -> estSecretaireDuCabinet(user, cabinetId);
            default -> false;
        };
    }

    private boolean estLePatient(User user, Patient patient) {
        return patient != null
                && patient.getUser() != null
                && patient.getUser().getId().equals(user.getId());
    }

    private boolean estAdminDuCabinet(User user, UUID cabinetId) {
        if (cabinetId == null) {
            return false;
        }
        return cabinetRepository.findByAdmin_Email(user.getEmail()).stream()
                .anyMatch(cabinet -> cabinet.getId().equals(cabinetId));
    }

    private boolean estMedecinDuCabinet(User user, UUID cabinetId) {
        if (cabinetId == null) {
            return false;
        }
        return medecinRepository.findByUser_Email(user.getEmail())
                .filter(medecin -> medecin.getCabinet() != null)
                .map(medecin -> medecin.getCabinet().getId().equals(cabinetId))
                .orElse(false);
    }

    private boolean estSecretaireDuCabinet(User user, UUID cabinetId) {
        if (cabinetId == null) {
            return false;
        }
        return secretaireRepository.findByUser_Email(user.getEmail())
                .filter(secretaire -> secretaire.getCabinet() != null)
                .map(secretaire -> secretaire.getCabinet().getId().equals(cabinetId))
                .orElse(false);
    }

    // =====================================================================
    // Resolution du cabinet de l'utilisateur connecte (staff)
    // =====================================================================

    private Cabinet resoudreCabinet(User user, UUID cabinetIdOptionnel) {
        return switch (user.getRole()) {
            case ADMIN -> resoudreCabinetAdmin(user, cabinetIdOptionnel);
            case MEDECIN -> medecinRepository.findByUser_Email(user.getEmail())
                    .map(medecin -> medecin.getCabinet())
                    .filter(Objects::nonNull)
                    .orElseThrow(() -> new RessourceNotFoundException(
                            "Cabinet introuvable pour ce medecin"
                    ));
            case SECRETAIRE -> secretaireRepository.findByUser_Email(user.getEmail())
                    .map(secretaire -> secretaire.getCabinet())
                    .filter(Objects::nonNull)
                    .orElseThrow(() -> new RessourceNotFoundException(
                            "Cabinet introuvable pour cette secretaire"
                    ));
            default -> throw new AccesInterditException("Vous n'avez pas acces a la messagerie");
        };
    }

    private Cabinet resoudreCabinetAdmin(User user, UUID cabinetIdOptionnel) {
        if (cabinetIdOptionnel != null) {
            Cabinet cabinet = cabinetRepository.findById(cabinetIdOptionnel)
                    .orElseThrow(() -> new RessourceNotFoundException("Cabinet introuvable"));
            if (cabinet.getAdmin() == null || !cabinet.getAdmin().getId().equals(user.getId())) {
                throw new AccesInterditException("Ce cabinet ne vous appartient pas");
            }
            return cabinet;
        }
        return cabinetRepository.findByAdmin_Email(user.getEmail()).stream()
                .findFirst()
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Aucun cabinet trouve pour cet administrateur"
                ));
    }

    // =====================================================================
    // Creation paresseuse des conversations (idempotente)
    // =====================================================================

    private Conversation recupererOuCreer(Cabinet cabinet, TypeConversation type, Patient patient) {
        return conversationRepository
                .findByCabinet_IdAndTypeAndPatient_Id(cabinet.getId(), type, patient.getId())
                .orElseGet(() -> conversationRepository.save(Conversation.builder()
                        .cabinet(cabinet)
                        .type(type)
                        .patient(patient)
                        .build()));
    }

    private Conversation recupererOuCreerEquipe(Cabinet cabinet) {
        return conversationRepository
                .findByCabinet_IdAndTypeAndPatientIsNull(cabinet.getId(), TypeConversation.EQUIPE)
                .orElseGet(() -> conversationRepository.save(Conversation.builder()
                        .cabinet(cabinet)
                        .type(TypeConversation.EQUIPE)
                        .patient(null)
                        .build()));
    }

    // =====================================================================
    // Lecture : mise a jour de la date de derniere lecture
    // =====================================================================

    private void enregistrerLecture(User user, Conversation conversation) {
        ConversationLecture lecture = lectureRepository
                .findByConversation_IdAndUser_Id(conversation.getId(), user.getId())
                .orElseGet(() -> ConversationLecture.builder()
                        .conversation(conversation)
                        .user(user)
                        .build());
        lecture.setDernierLuAt(LocalDateTime.now());
        lectureRepository.save(lecture);
    }

    // =====================================================================
    // Mapping vers les DTO
    // =====================================================================

    private List<ConversationResponse> trierEtMapper(
            List<Conversation> conversations,
            User user,
            Patient patient
    ){

        List<Conversation> triees = new ArrayList<>(conversations);
        triees.sort(Comparator.comparing(
                Conversation::getDernierMessageAt,
                Comparator.nullsLast(Comparator.<LocalDateTime>reverseOrder())
        ));
        return triees.stream().map(conversation -> toResponse(conversation, user, patient)).toList();
    }

    private ConversationResponse toResponse(Conversation conversation, User user, Patient patient) {
        Cabinet cabinet = conversation.getCabinet();
        Patient patientConversation = conversation.getPatient();
        String nomPatient = patientConversation != null && patientConversation.getUser() != null
                ? patientConversation.getUser().getName()
                : null;

        String titre;
        String sousTitre;


        if (patient != null) {
            titre = switch (conversation.getType()) {
                case PATIENT_MEDECIN -> "Equipe medicale";
                case PATIENT_SECRETAIRE -> "Secretariat";
                default -> "Equipe";
            };
            sousTitre = cabinet != null ? cabinet.getNom() : null;
        } else {
            titre = patientConversation != null ? nomPatient : "Equipe du cabinet";
            sousTitre = switch (conversation.getType()) {
                case PATIENT_MEDECIN -> "Espace medecins";
                case PATIENT_SECRETAIRE -> "Espace secretaires";
                default -> "Canal interne";
            };
        }

        Message dernier = messageRepository
                .findFirstByConversation_IdOrderByEnvoyeAtDesc(conversation.getId())
                .orElse(null);

        return new ConversationResponse(
                conversation.getId(),
                conversation.getType(),
                titre,
                sousTitre,
                cabinet != null ? cabinet.getId() : null,
                cabinet != null ? cabinet.getNom() : null,
                patientConversation != null ? patientConversation.getId() : null,
                nomPatient,
                dernier != null ? dernier.getContenu() : null,
                dernier != null ? dernier.getEnvoyeAt() : null,
                dernier != null && dernier.getExpediteur() != null ? dernier.getExpediteur().getName() : null,
                compterNonLus(conversation.getId(), user.getId())
        );
    }

    private long compterNonLus(UUID conversationId, UUID userId) {
        return lectureRepository.findByConversation_IdAndUser_Id(conversationId, userId)
                .filter(lecture -> lecture.getDernierLuAt() != null)
                .map(lecture -> messageRepository
                        .countByConversation_IdAndEnvoyeAtAfterAndExpediteur_IdNot(
                                conversationId,
                                lecture.getDernierLuAt(),
                                userId
                        ))
                .orElseGet(() -> messageRepository
                        .countByConversation_IdAndExpediteur_IdNot(conversationId, userId));
    }

    private MessageResponse toMessageResponse(Message message) {
        User expediteur = message.getExpediteur();
        return new MessageResponse(
                message.getId(),
                message.getConversation() != null ? message.getConversation().getId() : null,
                expediteur != null ? expediteur.getId() : null,
                expediteur != null ? expediteur.getEmail() : null,
                expediteur != null ? expediteur.getName() : null,
                expediteur != null ? expediteur.getRole() : null,
                message.getContenu(),
                message.getEnvoyeAt()
        );
    }
}
