package com.OS.ClinicOs.shared.email;

import com.OS.ClinicOs.cabinet.Dto.CabinetEmailConfigRequest;
import com.OS.ClinicOs.cabinet.Dto.CabinetEmailConfigResponse;
import com.OS.ClinicOs.cabinet.Entity.Cabinet;
import com.OS.ClinicOs.cabinet.Repository.CabinetRepository;
import com.OS.ClinicOs.shared.exception.exception_per.AutreException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import java.util.Properties;
import java.util.UUID;

@Service
public class EmailService {

    private final JavaMailSender mailSender;
    private final CabinetRepository cabinetRepository;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public EmailService(JavaMailSender mailSender, CabinetRepository cabinetRepository) {
        this.mailSender = mailSender;
        this.cabinetRepository = cabinetRepository;
    }

    public void sendSimpleEmail(String to, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } catch (RuntimeException e) {
            System.out.println("Problemme dans l'envoie de l'email : " + e.getMessage());
            throw new AutreException("Erreur lors de l'envoie de l'email a : " + to);
        }
    }

    public void sendHtmlEmail(String to, String subject, String htmlBody) {
        sendHtml(mailSender, fromEmail, null, to, subject, htmlBody);
    }

    // =====================================================================
    // Configuration de l'email du cabinet (SMTP + nom d'expediteur)
    // =====================================================================

    public CabinetEmailConfigResponse configurerEmailCabinet(UserDetails user, UUID cabinetId, CabinetEmailConfigRequest request) {
        Cabinet cabinet = getOwnedCabinet(cabinetId, user);

        cabinet.setEmailSmtpHost(request.smtpHost());
        cabinet.setEmailSmtpPort(request.smtpPort() != null ? request.smtpPort() : 587);
        cabinet.setEmailUsername(request.username());
        if (request.password() != null && !request.password().isBlank()) {
            cabinet.setEmailPassword(request.password());
        }
        cabinet.setEmailFromName(request.fromName());
        cabinet.setEmailEnabled(request.enabled() != null ? request.enabled() : true);

        this.cabinetRepository.save(cabinet);

        return mapToResponse(cabinet);
    }

    public CabinetEmailConfigResponse getConfigEmailCabinet(UserDetails user, UUID cabinetId) {
        Cabinet cabinet = getOwnedCabinet(cabinetId, user);
        return mapToResponse(cabinet);
    }

    public CabinetEmailConfigResponse desactiverEmailCabinet(UserDetails user, UUID cabinetId) {
        Cabinet cabinet = getOwnedCabinet(cabinetId, user);
        cabinet.setEmailEnabled(false);
        this.cabinetRepository.save(cabinet);
        return mapToResponse(cabinet);
    }

    // =====================================================================
    // Envoi d'un email HTML avec les parametres SMTP du cabinet
    // =====================================================================

    public void sendCabinetHtmlEmail(Cabinet cabinet, String to, String subject, String htmlBody) {
        if (cabinet != null && Boolean.TRUE.equals(cabinet.getEmailEnabled()) && configComplete(cabinet)) {
            JavaMailSenderImpl sender = new JavaMailSenderImpl();
            sender.setHost(cabinet.getEmailSmtpHost());
            sender.setPort(cabinet.getEmailSmtpPort());
            sender.setUsername(cabinet.getEmailUsername());
            sender.setPassword(cabinet.getEmailPassword());
            sender.setDefaultEncoding("UTF-8");

            Properties props = sender.getJavaMailProperties();
            props.put("mail.smtp.auth", "true");
            props.put("mail.smtp.starttls.enable", "true");
            props.put("mail.smtp.starttls.required", "true");
            sender.setJavaMailProperties(props);

            String fromName = (cabinet.getEmailFromName() != null && !cabinet.getEmailFromName().isBlank())
                    ? cabinet.getEmailFromName()
                    : "Cabinet";

            sendHtml(sender, cabinet.getEmailUsername(), fromName, to, subject, htmlBody);
        } else {
            sendHtmlEmail(to, subject, htmlBody);
        }
    }

    public void sendWelcomeEmail(String to, String name) {
        String subject = "Bienvenue sur ClinicOs";
        String htmlBody = "<div style=\"font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #e0e0e0;border-radius:8px;\">"
                + "<h2 style=\"color:#2563eb;\">Bienvenue, " + name + " !</h2>"
                + "<p>Votre compte a ete cree avec succes sur la plateforme <strong>ClinicOs</strong>.</p>"
                + "<p>Nous sommes ravis de vous compter parmi nos utilisateurs.</p>"
                + "<p style=\"color:#6b7280;\">Cordialement,<br/>L'equipe ClinicOs</p>"
                + "</div>";
        sendHtmlEmail(to, subject, htmlBody);
    }

    public void sendAccountCreatedEmail(String to, String name, String email, String generatedPassword) {
        sendAccountCreatedEmail(to, name, email, generatedPassword, "Medecin");
    }

    // Envoie les identifiants d'un nouveau compte PATIENT cree par le cabinet
    public void sendPatientAccountCreatedEmail(String to, String name, String email, String generatedPassword) {
        sendAccountCreatedEmail(to, name, email, generatedPassword, "Patient");
    }

    // Construit et envoie l'email d'identifiants avec le libelle du role (Medecin, Patient...)
    private void sendAccountCreatedEmail(String to, String name, String email, String generatedPassword, String roleLabel) {
        String subject = "Vos identifiants de connexion ClinicOs";
        String htmlBody = "<div style=\"font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #e0e0e0;border-radius:8px;\">"
                + "<h2 style=\"color:#2563eb;\">Bonjour, " + name + " !</h2>"
                + "<p>Un compte <strong>" + roleLabel + "</strong> a ete cree pour vous sur la plateforme <strong>ClinicOs</strong>.</p>"
                + "<p>Vos identifiants de connexion sont :</p>"
                + "<div style=\"background:#f3f4f6;padding:16px;border-radius:8px;\">"
                + "<p><strong>Email :</strong> " + email + "</p>"
                + "<p><strong>Mot de passe :</strong> " + generatedPassword + "</p>"
                + "</div>"
                + "<p style=\"color:#ef4444;\">Pour des raisons de securite, veuillez changer ce mot de passe apres votre premiere connexion.</p>"
                + "<p style=\"color:#6b7280;\">Cordialement,<br/>L'equipe ClinicOs</p>"
                + "</div>";
        sendHtmlEmail(to, subject, htmlBody);
    }

    public void sendPasswordResetEmail(String to, String name, String resetCode) {
        String subject = "Reinitialisation de votre mot de passe ClinicOs";
        String htmlBody = "<div style=\"font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #e0e0e0;border-radius:8px;\">"
                + "<h2 style=\"color:#2563eb;\">Bonjour, " + name + " !</h2>"
                + "<p>Vous avez demande la reinitialisation de votre mot de passe.</p>"
                + "<p>Votre code de verification est :</p>"
                + "<div style=\"background:#f3f4f6;padding:16px;border-radius:8px;text-align:center;font-size:24px;font-weight:bold;color:#2563eb;\">"
                + resetCode
                + "</div>"
                + "<p style=\"color:#6b7280;\">Si vous n'etes pas a l'origine de cette demande, ignorez cet email.</p>"
                + "<p style=\"color:#6b7280;\">Cordialement,<br/>L'equipe ClinicOs</p>"
                + "</div>";
        sendHtmlEmail(to, subject, htmlBody);
    }

    public void sendAppointmentConfirmationEmail(Cabinet cabinet, String to, String patientName, String date, String heure, String medecinName) {
        String subject = "Confirmation de votre rendez-vous ClinicOs";
        String htmlBody = "<div style=\"font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #e0e0e0;border-radius:8px;\">"
                + "<h2 style=\"color:#2563eb;\">Bonjour, " + patientName + " !</h2>"
                + "<p>Votre rendez-vous a bien ete confirme :</p>"
                + "<div style=\"background:#f3f4f6;padding:16px;border-radius:8px;\">"
                + "<p><strong>Date :</strong> " + date + "</p>"
                + "<p><strong>Heure :</strong> " + heure + "</p>"
                + "<p><strong>Medecin :</strong> " + medecinName + "</p>"
                + "</div>"
                + "<p style=\"color:#6b7280;\">Nous vous attendons a l'heure convenue.</p>"
                + "<p style=\"color:#6b7280;\">Cordialement,<br/>" + (cabinet != null && cabinet.getNom() != null ? cabinet.getNom() : "L'equipe ClinicOs") + "</p>"
                + "</div>";
        sendCabinetHtmlEmail(cabinet, to, subject, htmlBody);
    }

    public void sendMedicalRecordCreatedEmail(
            Cabinet cabinet,
            String to,
            String patientName,
            String dateConsultation,
            String cabinetName,
            String cabinetSpecialite,
            String cabinetVille,
            String medecinName,
            String medecinSpecialite) {

        String subject = cabinetName + " - Votre dossier medical a ete cree";
        String htmlBody =
                "<!DOCTYPE html>"
                + "<html lang=\"fr\"><head><meta charset=\"UTF-8\"></head><body "
                + "style=\"margin:0;padding:0;background-color:#f4f6f8;font-family:'Segoe UI',Arial,sans-serif;\">"
                + "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color:#f4f6f8;padding:24px 0;\">"
                + "<tr><td align=\"center\">"
                + "<table role=\"presentation\" width=\"600\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08);\">"

                + "<tr><td style=\"background:linear-gradient(135deg,#0a4a6b,#2563eb);padding:28px 32px;\">"
                + "<table role=\"presentation\" width=\"100%\"><tr>"
                + "<td align=\"center\">"
                + "<div style=\"color:#ffffff;font-size:26px;font-weight:700;letter-spacing:0.5px;\">Clinic<span style=\"color:#7dd3fc;\">Os</span></div>"
                + "<div style=\"color:#e0f2fe;font-size:13px;margin-top:4px;\">Plateforme de gestion medicale</div>"
                + "</td>"
                + "</tr></table>"
                + "</td></tr>"

                + "<tr><td style=\"padding:32px;\">"
                + "<div style=\"color:#111827;font-size:20px;font-weight:600;margin-bottom:8px;\">Bonjour " + patientName + ",</div>"
                + "<p style=\"color:#374151;font-size:15px;line-height:1.6;margin:0 0 16px;\">"
                + "Nous vous confirmons que votre <strong>dossier medical</strong> a bien ete cree au sein de notre etablissement. "
                + "Vous pouvez desormais retrouver l'integralite de votre suivi medical sur votre espace personnel.</p>"

                + "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;margin:4px 0 20px;\">"
                + "<tr><td style=\"padding:20px;\">"
                + "<div style=\"font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#6b7280;margin-bottom:12px;\">Details du dossier</div>"
                + "<div style=\"margin-bottom:10px;\"><span style=\"color:#6b7280;font-size:14px;\">Date de consultation : </span><span style=\"color:#111827;font-size:14px;font-weight:600;\">" + dateConsultation + "</span></div>"
                + "<div style=\"margin-bottom:10px;\"><span style=\"color:#6b7280;font-size:14px;\">Medecin traitant : </span><span style=\"color:#111827;font-size:14px;font-weight:600;\">" + medecinName + " (" + medecinSpecialite + ")</span></div>"
                + "<div><span style=\"color:#6b7280;font-size:14px;\">Etablissement : </span><span style=\"color:#111827;font-size:14px;font-weight:600;\">" + cabinetName + " - " + cabinetSpecialite + "</span></div>"
                + "</td></tr></table>"

                + "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background:linear-gradient(135deg,#f0f9ff,#e0f2fe);border:1px solid #bae6fd;border-radius:10px;margin-bottom:20px;\">"
                + "<tr><td style=\"padding:16px 20px;\">"
                + "<div style=\"color:#0c4a6e;font-size:15px;font-weight:600;margin-bottom:4px;\">Le cabinet " + cabinetName + "</div>"
                + "<div style=\"color:#334155;font-size:14px;line-height:1.6;\">"
                + (cabinetVille != null && !cabinetVille.isBlank() ? "Adresse : " + cabinetVille : "Spécialite : " + cabinetSpecialite)
                + "</div>"
                + "</td></tr></table>"

                + "<p style=\"color:#374151;font-size:15px;line-height:1.6;margin:0 0 16px;\">"
                + "Pour tout renseignement, notre equipe reste a votre entiere disposition. "
                + "Nous vous remercions de votre confiance et restons a votre ecoute.</p>"

                + "</td></tr>"

                + "<tr><td style=\"background-color:#f8fafc;padding:20px 32px;text-align:center;border-top:1px solid #e2e8f0;\">"
                + "<div style=\"color:#6b7280;font-size:12px;line-height:1.7;\">"
                + "Cet email a ete envoye automatiquement depuis la plateforme <strong style=\"color:#2563eb;\">ClinicOs</strong>.<br/>"
                + "Cordialement,<br/><strong>L'equipe " + cabinetName + "</strong>"
                + "</div>"
                + "</td></tr>"

                + "</table>"
                + "</td></tr></table>"
                + "</body></html>";

        sendCabinetHtmlEmail(cabinet, to, subject, htmlBody);
    }

    // =====================================================================
    // Methodes privees
    // =====================================================================

    private void sendHtml(JavaMailSender sender, String from, String fromName, String to, String subject, String htmlBody) {
        try {
            MimeMessage message = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            if (fromName != null && !fromName.isBlank()) {
                helper.setFrom(from, fromName);
            } else {
                helper.setFrom(from);
            }
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            sender.send(message);
        } catch (MessagingException | java.io.UnsupportedEncodingException e) {
            System.out.println("Problemme dans l'envoie de l'email : " + e.getMessage());
            throw new AutreException("Erreur lors de l'envoie de l'email a : " + to);
        }
    }

    private boolean configComplete(Cabinet cabinet) {
        return cabinet.getEmailSmtpHost() != null && !cabinet.getEmailSmtpHost().isBlank()
                && cabinet.getEmailSmtpPort() != null
                && cabinet.getEmailUsername() != null && !cabinet.getEmailUsername().isBlank()
                && cabinet.getEmailPassword() != null && !cabinet.getEmailPassword().isBlank();
    }

    private Cabinet getOwnedCabinet(UUID cabinetId, UserDetails user) {
        Cabinet cabinet = cabinetRepository.findById(cabinetId)
                .orElseThrow(() -> new RessourceNotFoundException("cabinet n'existe pas "));
        if (user == null || cabinet.getAdmin() == null
                || !cabinet.getAdmin().getEmail().equals(user.getUsername())) {
            throw new RessourceNotFoundException("cabinet n'existe pas pour ce compte ");
        }
        return cabinet;
    }

    private CabinetEmailConfigResponse mapToResponse(Cabinet cabinet) {
        return new CabinetEmailConfigResponse(
                cabinet.getId(),
                cabinet.getEmailSmtpHost(),
                cabinet.getEmailSmtpPort(),
                cabinet.getEmailUsername(),
                cabinet.getEmailFromName(),
                cabinet.getEmailEnabled()
        );
    }
}