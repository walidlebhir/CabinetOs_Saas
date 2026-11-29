package com.OS.ClinicOs.dossiermedical;

import com.OS.ClinicOs.dossiermedical.dto.*;
import com.OS.ClinicOs.dossiermedical.entity.Enum.StatutAffectation;
import com.OS.ClinicOs.dossiermedical.repository.*;
import com.OS.ClinicOs.dossiermedical.services.*;
import com.OS.ClinicOs.medecin.entity.Medecin;
import com.OS.ClinicOs.medecin.repository.MedecinRepository;
import com.OS.ClinicOs.notification.services.NotificationService;
import com.OS.ClinicOs.notification.entity.Enum.TypeNotification;
import com.OS.ClinicOs.patient.entity.Patient;
import com.OS.ClinicOs.patient.repository.PatientRepository;
import com.OS.ClinicOs.patient.Services.PatientDossierValidationService;
import com.OS.ClinicOs.renezvous.entity.Rendezvous;
import com.OS.ClinicOs.renezvous.repository.RendezvousRepository;
import com.OS.ClinicOs.shared.email.EmailService;
import com.OS.ClinicOs.shared.exception.exception_per.RegleMetierException;
import com.OS.ClinicOs.user.entity.Enum.Role;
import com.OS.ClinicOs.user.entity.User;
import com.OS.ClinicOs.user.repository.UserRepository;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.transaction.TestTransaction;
import java.time.LocalDateTime;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@DataJpaTest
@Import({DossierAffectationService.class, PatientDossierValidationService.class, AffectationEmailListener.class})
class DossierAffectationIntegrationTest {
    @Autowired private DossierAffectationService creation;
    @Autowired private PatientDossierValidationService validation;
    @Autowired private UserRepository users;
    @Autowired private PatientRepository patients;
    @Autowired private MedecinRepository medecins;
    @Autowired private RendezvousRepository rendezvous;
    @Autowired private DossiermedicalRepository dossiers;
    @Autowired private DossierAffectationRepository demandes;
    @MockitoBean private EmailService emails;
    @MockitoBean private NotificationService notifications;

    private User medecin;
    private User patient;
    private DossieMedicaleRequest request;

    @BeforeEach
    void setup() {
        medecin = users.save(User.builder().email(UUID.randomUUID() + "@test.com")
                .name("Medecin").password("test").role(Role.MEDECIN).build());
        Medecin profil = medecins.save(Medecin.builder().user(medecin).nom("Alami").prenom("Salma").build());
        medecin.setMedecin(profil);
        patient = creerPatient();
        Rendezvous rdv = rendezvous.save(Rendezvous.builder()
                .medecin(profil).patient(patient.getPatient()).build());
        request = new DossieMedicaleRequest(patient.getEmail(), "Diagnostic prive",
                "Observation", "Traitement", rdv.getId(), LocalDateTime.now());
    }

    private User creerPatient() {
        User user = users.save(User.builder().email(UUID.randomUUID() + "@test.com")
                .name("Patient").password("test").role(Role.PATIENT).build());
        user.setPatient(patients.save(Patient.builder().user(user).build()));
        return user;
    }

    @Test
    void creationAttendLeConsentementEtNePubliePasLeDossierAuPatient() {
        var response = creation.creer(medecin.getEmail(), request);
        assertEquals(StatutAffectation.EN_ATTENTE, response.statut());
        assertNull(dossiers.findById(response.dossierId()).orElseThrow().getPatient());
        assertTrue(validation.dossiers(patient.getEmail()).isEmpty());
        assertEquals(1, validation.demandes(patient.getEmail()).size());
        verify(notifications).createForRecipient(eq(patient), isNull(),
                eq(TypeNotification.ACTIVITE_MEDECIN), eq("Dossier medical a confirmer"), anyString());
        verifyNoInteractions(emails);
    }

    @Test
    void acceptationRattacheLeDossierEtSupporteUneNouvelleTentative() {
        var response = creation.creer(medecin.getEmail(), request);
        assertEquals(StatutAffectation.ACCEPTEE, validation.decider(patient.getEmail(), response.id(), true).statut());
        assertEquals(StatutAffectation.ACCEPTEE, validation.decider(patient.getEmail(), response.id(), true).statut());
        assertEquals(1, validation.dossiers(patient.getEmail()).size());
        assertEquals("Diagnostic prive", validation.dossiers(patient.getEmail()).getFirst().diagnostic());
    }

    @Test
    void refusNeRattachePasEtInterditUneDecisionOpposee() {
        var response = creation.creer(medecin.getEmail(), request);
        validation.decider(patient.getEmail(), response.id(), false);
        validation.decider(patient.getEmail(), response.id(), false);
        assertTrue(validation.dossiers(patient.getEmail()).isEmpty());
        assertThrows(RegleMetierException.class, () -> validation.decider(patient.getEmail(), response.id(), true));
    }

    @Test
    void unAutrePatientNePeutNiVoirNiAccepterLaDemande() {
        var response = creation.creer(medecin.getEmail(), request);
        User autre = creerPatient();
        assertTrue(validation.demandes(autre.getEmail()).isEmpty());
        assertThrows(AccessDeniedException.class, () -> validation.decider(autre.getEmail(), response.id(), true));
        assertEquals(StatutAffectation.EN_ATTENTE, demandes.findById(response.id()).orElseThrow().getStatut());
    }

    @Test
    void creationRepeteeNeCreePasDeuxDossiers() {
        var first = creation.creer(medecin.getEmail(), request);
        assertEquals(first.id(), creation.creer(medecin.getEmail(), request).id());
        assertEquals(1, creation.lister(medecin.getEmail()).size());
        verify(notifications, times(1)).createForRecipient(eq(patient), isNull(),
                eq(TypeNotification.ACTIVITE_MEDECIN), anyString(), anyString());
    }

    @Test
    void emailDoitCorrespondreAuPatientDuRendezvous() {
        User autre = creerPatient();
        var incorrect = new DossieMedicaleRequest(autre.getEmail(), "", "", "", request.id_rendezvous(), null);
        assertThrows(RegleMetierException.class, () -> creation.creer(medecin.getEmail(), incorrect));
        assertTrue(dossiers.findByRendezvous_Id(request.id_rendezvous()).isEmpty());
    }

    @Test
    void refuseUnCompteSansRolePatient() {
        var incorrect = new DossieMedicaleRequest(medecin.getEmail(), "", "", "", request.id_rendezvous(), null);
        assertThrows(RegleMetierException.class, () -> creation.creer(medecin.getEmail(), incorrect));
    }

    @Test
    void unAutreMedecinNePeutPasUtiliserLeRendezvous() {
        User autre = users.save(User.builder().email(UUID.randomUUID() + "@test.com")
                .name("Autre").password("test").role(Role.MEDECIN).build());
        autre.setMedecin(medecins.save(Medecin.builder().user(autre).nom("Autre").build()));
        assertThrows(AccessDeniedException.class, () -> creation.creer(autre.getEmail(), request));
    }

    @Test
    void emailEstEnvoyeUniquementApresCommit() {
        creation.creer(medecin.getEmail(), request);
        verifyNoInteractions(emails);
        TestTransaction.flagForCommit();
        TestTransaction.end();
        verify(emails).sendCabinetHtmlEmail(isNull(), eq(patient.getEmail()), anyString(), contains("/espace-patient/dossiers"));
    }

    @Test
    void rollbackNEnvoiePasDEmail() {
        var response = creation.creer(medecin.getEmail(), request);
        TestTransaction.flagForRollback();
        TestTransaction.end();
        verifyNoInteractions(emails);
        assertTrue(demandes.findById(response.id()).isEmpty());
    }

    @Test
    void echecSMTPConserveLaDemandeEtPermetUnRenvoi() {
        doThrow(new RuntimeException("SMTP indisponible")).when(emails)
                .sendCabinetHtmlEmail(any(), anyString(), anyString(), anyString());
        var response = creation.creer(medecin.getEmail(), request);
        TestTransaction.flagForCommit();
        assertDoesNotThrow(TestTransaction::end);
        assertTrue(demandes.findById(response.id()).isPresent());
        TestTransaction.start();
        creation.renvoyerEmail(medecin.getEmail(), response.id());
        TestTransaction.flagForCommit();
        TestTransaction.end();
        verify(emails, times(2)).sendCabinetHtmlEmail(any(), eq(patient.getEmail()), anyString(), anyString());
    }
}
