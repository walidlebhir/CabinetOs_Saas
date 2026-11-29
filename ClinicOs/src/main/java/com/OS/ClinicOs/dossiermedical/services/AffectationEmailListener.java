package com.OS.ClinicOs.dossiermedical.services;

import com.OS.ClinicOs.shared.email.EmailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.util.HtmlUtils;

@Component
public class AffectationEmailListener {
    private static final Logger LOG = LoggerFactory.getLogger(AffectationEmailListener.class);
    private final EmailService emailService;
    private final String frontendUrl;

    public AffectationEmailListener(EmailService emailService,
            @Value("${app.frontend-url:http://localhost:3000}") String frontendUrl) {
        this.emailService = emailService;
        this.frontendUrl = frontendUrl.replaceAll("/+$", "");
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void envoyer(AffectationEmailEvent event) {
        String lien = HtmlUtils.htmlEscape(frontendUrl + "/espace-patient/dossiers");
        String html = "<p>Bonjour,</p><p>Le Dr "
                + HtmlUtils.htmlEscape(event.medecin())
                + " souhaite vous rattacher un dossier medical sur ClinicOs.</p>"
                + "<p>Connectez-vous a votre compte patient pour accepter ou refuser cette demande.</p>"
                + "<p><a href='" + lien + "'>Consulter mes demandes</a></p>"
                + "<p>Aucune acceptation ne sera effectuee par l'ouverture de cet email.</p>";
        try {
            emailService.sendCabinetHtmlEmail(event.cabinet(), event.email(),
                    "ClinicOs - Demande de rattachement d'un dossier medical", html);
        } catch (RuntimeException ex) {
            // The saved request remains available in the patient space and can be resent.
            LOG.error("Email de la demande {} non envoye. Un renvoi est possible.", event.demandeId(), ex);
        }
    }
}
