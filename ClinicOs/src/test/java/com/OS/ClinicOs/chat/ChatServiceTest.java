package com.OS.ClinicOs.chat;

import com.OS.ClinicOs.cabinet.Entity.Cabinet;
import com.OS.ClinicOs.cabinet.Repository.CabinetRepository;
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
import com.OS.ClinicOs.chat.services.ChatService;
import com.OS.ClinicOs.medecin.Entity.Medecin;
import com.OS.ClinicOs.medecin.Repository.MedecinRepository;
import com.OS.ClinicOs.patient.Entity.Patient;
import com.OS.ClinicOs.patient.Repository.PatientRepository;
import com.OS.ClinicOs.renezvous.Repository.RendezvousRepository;
import com.OS.ClinicOs.secretaire.Repository.SecretaireRepository;
import com.OS.ClinicOs.shared.exception.exception_per.AccesInterditException;
import com.OS.ClinicOs.shared.exception.exception_per.PersonnelleException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.Entity.User;
import com.OS.ClinicOs.user.Entity.Enum.Role;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class ChatServiceTest {

    @Mock private ConversationRepository conversationRepository;
    @Mock private MessageRepository messageRepository;
    @Mock private ConversationLectureRepository lectureRepository;
    @Mock private PatientRepository patientRepository;
    @Mock private RendezvousRepository rendezvousRepository;
    @Mock private MedecinRepository medecinRepository;
    @Mock private SecretaireRepository secretaireRepository;
    @Mock private CabinetRepository cabinetRepository;

    private ChatService service;
    private UUID cabinetId;
    private UUID userId;

    @BeforeEach
    void setUp() {
        service = new ChatService(
                conversationRepository,
                messageRepository,
                lectureRepository,
                patientRepository,
                rendezvousRepository,
                medecinRepository,
                secretaireRepository,
                cabinetRepository
        );
        cabinetId = UUID.randomUUID();
        userId = UUID.randomUUID();
    }

    private User user(Role role) {
        User user = mock(User.class);
        when(user.getRole()).thenReturn(role);
        when(user.getEmail()).thenReturn("user@test.com");
        when(user.getId()).thenReturn(userId);
        return user;
    }

    private Cabinet cabinet() {
        Cabinet cabinet = mock(Cabinet.class);
        when(cabinet.getId()).thenReturn(cabinetId);
        when(cabinet.getNom()).thenReturn("Cabinet Test");
        return cabinet;
    }

    private Conversation conversation(TypeConversation type, Cabinet cabinet, Patient patient) {
        Conversation conversation = mock(Conversation.class);
        when(conversation.getId()).thenReturn(UUID.randomUUID());
        when(conversation.getType()).thenReturn(type);
        when(conversation.getCabinet()).thenReturn(cabinet);
        when(conversation.getPatient()).thenReturn(patient);
        return conversation;
    }

    @Test
    void getConversations_utilisateurNull_lanceAccesInterdit() {
        assertThrows(AccesInterditException.class, () -> service.getConversations(null, null));
    }

    @Test
    void getConversations_patient_retourneSesConversations() {
        User user = user(Role.PATIENT);
        Patient patient = mock(Patient.class);
        when(patient.getId()).thenReturn(UUID.randomUUID());
        when(patientRepository.findByUser_EmailAndDeletedAtIsNull("user@test.com"))
                .thenReturn(Optional.of(patient));
        when(rendezvousRepository.findAllByPatient(patient)).thenReturn(List.of());
        when(conversationRepository.findByPatient_Id(patient.getId())).thenReturn(List.of());

        assertTrue(service.getConversations(user, null).isEmpty());
    }

    @Test
    void getConversations_patientSansProfil_lanceException() {
        User user = user(Role.PATIENT);
        when(patientRepository.findByUser_EmailAndDeletedAtIsNull(anyString())).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class, () -> service.getConversations(user, null));
    }

    @Test
    void getConversations_medecin_retourneLesConversationsVisibles() {
        User user = user(Role.MEDECIN);
        Cabinet cabinet = cabinet();
        Medecin medecin = mock(Medecin.class);
        when(medecin.getCabinet()).thenReturn(cabinet);
        when(medecinRepository.findByUser_Email("user@test.com")).thenReturn(Optional.of(medecin));

        Conversation equipe = conversation(TypeConversation.EQUIPE, cabinet, null);
        when(conversationRepository.findByCabinet_IdAndTypeAndPatientIsNull(cabinetId, TypeConversation.EQUIPE))
                .thenReturn(Optional.of(equipe));
        when(conversationRepository.findByCabinet_Id(cabinetId)).thenReturn(List.of(equipe));
        when(messageRepository.findFirstByConversation_IdOrderByEnvoyeAtDesc(any())).thenReturn(Optional.empty());
        when(lectureRepository.findByConversation_IdAndUser_Id(any(), any())).thenReturn(Optional.empty());
        when(messageRepository.countByConversation_IdAndExpediteur_IdNot(any(), any())).thenReturn(0L);

        List<ConversationResponse> result = service.getConversations(user, null);

        assertEquals(1, result.size());
        assertEquals(TypeConversation.EQUIPE, result.get(0).type());
    }

    @Test
    void getConversations_medecinSansCabinet_lanceException() {
        User user = user(Role.MEDECIN);
        when(medecinRepository.findByUser_Email("user@test.com")).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class, () -> service.getConversations(user, null));
    }

    @Test
    void getMessages_retourneLaPage() {
        User user = user(Role.ADMIN);
        Cabinet cabinet = cabinet();
        Conversation conversation = conversation(TypeConversation.EQUIPE, cabinet, null);
        when(conversationRepository.findById(conversation.getId())).thenReturn(Optional.of(conversation));
        when(cabinetRepository.findByAdmin_Email("user@test.com")).thenReturn(List.of(cabinet));
        when(messageRepository.findByConversation_IdOrderByEnvoyeAtDesc(any(), any(PageRequest.class)))
                .thenReturn(Page.empty());

        MessagePageResponse result = service.getMessages(user, conversation.getId(), -1, 500);

        assertTrue(result.messages().isEmpty());
        verify(messageRepository).findByConversation_IdOrderByEnvoyeAtDesc(
                any(), org.mockito.ArgumentMatchers.eq(PageRequest.of(0, 100)));
    }

    @Test
    void getMessages_conversationInexistante_lanceException() {
        User user = user(Role.ADMIN);
        UUID conversationId = UUID.randomUUID();
        when(conversationRepository.findById(conversationId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> service.getMessages(user, conversationId, 0, 20));
    }

    @Test
    void getMessages_accesInterditPourUnAutrePatient() {
        User user = user(Role.PATIENT);
        Patient patient = mock(Patient.class);
        User autre = mock(User.class);
        when(autre.getId()).thenReturn(UUID.randomUUID());
        when(patient.getUser()).thenReturn(autre);
        Cabinet cabinet = cabinet();
        Conversation conversation = conversation(TypeConversation.PATIENT_MEDECIN, cabinet, patient);
        when(conversationRepository.findById(conversation.getId())).thenReturn(Optional.of(conversation));

        assertThrows(AccesInterditException.class,
                () -> service.getMessages(user, conversation.getId(), 0, 20));
    }

    @Test
    void envoyerMessage_contenuVide_lanceException() {
        User user = user(Role.ADMIN);

        assertThrows(PersonnelleException.class,
                () -> service.envoyerMessage(user, UUID.randomUUID(), "   "));
        verify(conversationRepository, never()).findById(any());
    }

    @Test
    void envoyerMessage_conversationNull_lanceException() {
        User user = user(Role.ADMIN);

        assertThrows(PersonnelleException.class,
                () -> service.envoyerMessage(user, null, "bonjour"));
    }

    @Test
    void envoyerMessage_contenuTropLong_lanceException() {
        User user = user(Role.ADMIN);

        assertThrows(PersonnelleException.class,
                () -> service.envoyerMessage(user, UUID.randomUUID(), "a".repeat(2001)));
    }

    @Test
    void envoyerMessage_sauvegardeLeMessageEtLaLecture() {
        User user = user(Role.ADMIN);
        Cabinet cabinet = cabinet();
        Conversation conversation = conversation(TypeConversation.EQUIPE, cabinet, null);
        when(conversationRepository.findById(conversation.getId())).thenReturn(Optional.of(conversation));
        when(cabinetRepository.findByAdmin_Email("user@test.com")).thenReturn(List.of(cabinet));
        when(messageRepository.save(any(Message.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(lectureRepository.findByConversation_IdAndUser_Id(any(), any())).thenReturn(Optional.empty());

        MessageResponse result = service.envoyerMessage(user, conversation.getId(), "  Bonjour  ");

        assertNotNull(result);
        assertEquals("Bonjour", result.contenu());
        verify(conversationRepository).save(conversation);
        verify(lectureRepository).save(any(ConversationLecture.class));
    }

    @Test
    void marquerLue_retourneLeMessageDeConfirmation() {
        User user = user(Role.ADMIN);
        Cabinet cabinet = cabinet();
        Conversation conversation = conversation(TypeConversation.EQUIPE, cabinet, null);
        when(conversationRepository.findById(conversation.getId())).thenReturn(Optional.of(conversation));
        when(cabinetRepository.findByAdmin_Email("user@test.com")).thenReturn(List.of(cabinet));
        when(lectureRepository.findByConversation_IdAndUser_Id(any(), any())).thenReturn(Optional.empty());

        assertEquals("Conversation marquee comme lue.", service.marquerLue(user, conversation.getId()));
        verify(lectureRepository).save(any(ConversationLecture.class));
    }

    @Test
    void getConversations_admin_chargeLeCanalEquipe() {
        User user = user(Role.ADMIN);
        Cabinet cabinet = cabinet();
        when(cabinetRepository.findByAdmin_Email("user@test.com")).thenReturn(List.of(cabinet));
        Conversation equipe = conversation(TypeConversation.EQUIPE, cabinet, null);
        when(conversationRepository.findByCabinet_IdAndTypeAndPatientIsNull(cabinetId, TypeConversation.EQUIPE))
                .thenReturn(Optional.empty());
        when(conversationRepository.save(any(Conversation.class))).thenReturn(equipe);
        when(conversationRepository.findByCabinet_Id(cabinetId)).thenReturn(List.of(equipe));
        when(messageRepository.findFirstByConversation_IdOrderByEnvoyeAtDesc(any())).thenReturn(Optional.empty());
        when(lectureRepository.findByConversation_IdAndUser_Id(any(), any())).thenReturn(Optional.empty());
        when(messageRepository.countByConversation_IdAndExpediteur_IdNot(any(), any())).thenReturn(0L);

        List<ConversationResponse> result = service.getConversations(user, null);

        assertEquals(1, result.size());
        verify(conversationRepository).save(any(Conversation.class));
    }
}
