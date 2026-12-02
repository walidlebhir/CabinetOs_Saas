package com.OS.ClinicOs.shared;

import com.OS.ClinicOs.cabinet.dto.CabinetEmailConfigRequest;
import com.OS.ClinicOs.cabinet.dto.CabinetEmailConfigResponse;
import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.cabinet.repository.CabinetRepository;
import com.OS.ClinicOs.shared.email.EmailService;
import com.OS.ClinicOs.shared.exception.exception_per.AutreException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;
import java.util.Properties;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class EmailServiceTest {

    @Mock private JavaMailSender mailSender;
    @Mock private CabinetRepository cabinetRepository;

    private EmailService emailService;

    @BeforeEach
    void setUp() {
        emailService = new EmailService(mailSender, cabinetRepository);
        ReflectionTestUtils.setField(emailService, "fromEmail", "noreply@clinicos.com");
        when(mailSender.createMimeMessage())
                .thenReturn(new MimeMessage(Session.getInstance(new Properties())));
    }

    @Test
    void sendSimpleEmail_envoieUnEmailTexte() {
        emailService.sendSimpleEmail("patient@test.com", "Sujet", "Message");

        ArgumentCaptor<SimpleMailMessage> captor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mailSender).send(captor.capture());
        assertEquals("noreply@clinicos.com", captor.getValue().getFrom());
        assertEquals("patient@test.com", captor.getValue().getTo()[0]);
        assertEquals("Sujet", captor.getValue().getSubject());
        assertEquals("Message", captor.getValue().getText());
    }

    @Test
    void sendSimpleEmail_echec_lanceAutreException() {
        var smtpFailure = new RuntimeException("SMTP down");
        doThrow(smtpFailure).when(mailSender).send(any(SimpleMailMessage.class));

        var failure = assertThrows(AutreException.class,
                () -> emailService.sendSimpleEmail("patient@test.com", "Sujet", "Message"));
        assertSame(smtpFailure, failure.getCause());
    }

    @Test
    void sendHtmlEmail_envoieUnEmailHtml() {
        emailService.sendHtmlEmail("patient@test.com", "Sujet", "<p>Bonjour</p>");

        verify(mailSender).send(any(MimeMessage.class));
    }

    @Test
    void configurerEmailCabinet_enregistreLaConfiguration() {
        UUID cabinetId = UUID.randomUUID();
        UserDetails admin = mock(UserDetails.class);
        when(admin.getUsername()).thenReturn("admin@test.com");
        Cabinet cabinet = mock(Cabinet.class);
        UUID cabinetUuid = cabinetId;
        when(cabinet.getId()).thenReturn(cabinetUuid);
        com.OS.ClinicOs.user.entity.User adminUser = mock(com.OS.ClinicOs.user.entity.User.class);
        when(adminUser.getEmail()).thenReturn("admin@test.com");
        when(cabinet.getAdmin()).thenReturn(adminUser);
        when(cabinet.getEmailSmtpPort()).thenReturn(587);
        when(cabinet.getEmailEnabled()).thenReturn(true);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));

        CabinetEmailConfigResponse result = emailService.configurerEmailCabinet(admin, cabinetId,
                new CabinetEmailConfigRequest("smtp.test.com", null, "user", "pass", "Cabinet Test", null));

        assertEquals(587, result.smtpPort());
        assertEquals(Boolean.TRUE, result.enabled());
        verify(cabinet).setEmailSmtpHost("smtp.test.com");
        verify(cabinet).setEmailPassword("pass");
        verify(cabinetRepository).save(cabinet);
    }

    @Test
    void configurerEmailCabinet_motDePasseVide_conserveLAncien() {
        UUID cabinetId = UUID.randomUUID();
        UserDetails admin = mock(UserDetails.class);
        when(admin.getUsername()).thenReturn("admin@test.com");
        Cabinet cabinet = mock(Cabinet.class);
        com.OS.ClinicOs.user.entity.User adminUser = mock(com.OS.ClinicOs.user.entity.User.class);
        when(adminUser.getEmail()).thenReturn("admin@test.com");
        when(cabinet.getAdmin()).thenReturn(adminUser);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));

        emailService.configurerEmailCabinet(admin, cabinetId,
                new CabinetEmailConfigRequest("smtp.test.com", 465, "user", "  ", "Cabinet", true));

        verify(cabinet, never()).setEmailPassword(any());
    }

    @Test
    void getConfigEmailCabinet_cabinetInexistant_lanceException() {
        UserDetails admin = mock(UserDetails.class);
        when(cabinetRepository.findById(any())).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> emailService.getConfigEmailCabinet(admin, UUID.randomUUID()));
    }

    @Test
    void getConfigEmailCabinet_pasProprietaire_lanceException() {
        UUID cabinetId = UUID.randomUUID();
        UserDetails admin = mock(UserDetails.class);
        when(admin.getUsername()).thenReturn("autre@test.com");
        Cabinet cabinet = mock(Cabinet.class);
        com.OS.ClinicOs.user.entity.User adminUser = mock(com.OS.ClinicOs.user.entity.User.class);
        when(adminUser.getEmail()).thenReturn("admin@test.com");
        when(cabinet.getAdmin()).thenReturn(adminUser);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));

        assertThrows(RessourceNotFoundException.class,
                () -> emailService.getConfigEmailCabinet(admin, cabinetId));
    }

    @Test
    void desactiverEmailCabinet_desactiveLEmail() {
        UUID cabinetId = UUID.randomUUID();
        UserDetails admin = mock(UserDetails.class);
        when(admin.getUsername()).thenReturn("admin@test.com");
        Cabinet cabinet = mock(Cabinet.class);
        com.OS.ClinicOs.user.entity.User adminUser = mock(com.OS.ClinicOs.user.entity.User.class);
        when(adminUser.getEmail()).thenReturn("admin@test.com");
        when(cabinet.getAdmin()).thenReturn(adminUser);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));

        emailService.desactiverEmailCabinet(admin, cabinetId);

        verify(cabinet).setEmailEnabled(false);
        verify(cabinetRepository).save(cabinet);
    }

    @Test
    void sendCabinetHtmlEmail_cabinetDesactive_utiliseLeMailerParDefaut() {
        Cabinet cabinet = mock(Cabinet.class);
        when(cabinet.getEmailEnabled()).thenReturn(false);

        emailService.sendCabinetHtmlEmail(cabinet, "patient@test.com", "Sujet", "<p>Message</p>");

        verify(mailSender).send(any(MimeMessage.class));
    }

    @Test
    void sendWelcomeEmail_envoieUnEmail() {
        emailService.sendWelcomeEmail("patient@test.com", "Ali");

        verify(mailSender).send(any(MimeMessage.class));
    }

    @Test
    void sendAccountCreatedEmail_envoieLesIdentifiants() {
        emailService.sendAccountCreatedEmail("medecin@test.com", "Dr Ali", "medecin@test.com", "pwd123");

        verify(mailSender).send(any(MimeMessage.class));
    }

    @Test
    void sendPatientAccountCreatedEmail_envoieLesIdentifiants() {
        emailService.sendPatientAccountCreatedEmail("patient@test.com", "Ali", "patient@test.com", "pwd123");

        verify(mailSender).send(any(MimeMessage.class));
    }

    @Test
    void sendPasswordResetEmail_envoieLeCode() {
        emailService.sendPasswordResetEmail("patient@test.com", "Ali", "123456");

        verify(mailSender).send(any(MimeMessage.class));
    }

    @Test
    void sendAppointmentConfirmationEmail_envoieLEmail() {
        emailService.sendAppointmentConfirmationEmail(null, "patient@test.com",
                "Ali", "2026-05-12", "09:00", "Dr Benali");

        verify(mailSender).send(any(MimeMessage.class));
    }

    @Test
    void sendMedicalRecordCreatedEmail_envoieLEmail() {
        emailService.sendMedicalRecordCreatedEmail(null, "patient@test.com", "Ali",
                "2026-05-12", "Cabinet Test", "Cardiologie", "Rabat", "Dr Benali", "Cardiologue");

        verify(mailSender).send(any(MimeMessage.class));
    }
}
