package com.OS.ClinicOs.shared.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.dao.DataAccessException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

@Configuration
public class EnumCheckConstraintConfig {
    private static final Logger log = LoggerFactory.getLogger(EnumCheckConstraintConfig.class);

    // Les contraintes CHECK generees par Hibernate pour les colonnes @Enumerated sont
    // creees uniquement a la creation de la table. Comme l'application tourne en
    // ddl-auto=update, ces contraintes ne sont jamais mises a jour lorsque de nouvelles
    // valeurs d'enum sont ajoutees (ex : TypeCanal.IN_APP, TypeNotification.PUBLICATION).
    // On supprime ici les contraintes perimees de la table notification a chaque demarrage.


    @Bean
    public CommandLineRunner dropNotificationEnumCheckConstraints(JdbcTemplate jdbcTemplate) {
        return args -> {
            String[] constraints = {
                "notification_canal_check",
                "notification_type_check",
                "notification_status_check"
            };
            for (String constraint : constraints) {
                try {
                    jdbcTemplate.execute("ALTER TABLE notification DROP CONSTRAINT IF EXISTS " + constraint);
                } catch (DataAccessException ex) {
                    log.warn("Impossible de mettre a jour la contrainte {}", constraint, ex);
                }
            }
        };
    }
}