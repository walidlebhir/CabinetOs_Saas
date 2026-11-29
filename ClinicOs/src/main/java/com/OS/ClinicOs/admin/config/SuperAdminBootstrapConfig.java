package com.OS.ClinicOs.admin.config;

import com.OS.ClinicOs.user.entity.User;
import com.OS.ClinicOs.user.entity.Enum.Role;
import com.OS.ClinicOs.user.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Arrays;
import java.util.stream.Collectors;

@Configuration
public class SuperAdminBootstrapConfig {

    private static final Logger log = LoggerFactory.getLogger(SuperAdminBootstrapConfig.class);

    private static final String CONTRAINTE_ROLE = "users_role_check";

    @Bean
    public ApplicationRunner superAdminBootstrap(

            UserRepository userRepository,
            JdbcTemplate jdbcTemplate,
            PasswordEncoder passwordEncoder,
            @Value("${app.superadmin.sync-role-constraint:true}") boolean synchroniserContrainte,
            @Value("${app.superadmin.bootstrap-email:}") String email,
            @Value("${app.superadmin.bootstrap-password:}") String password
    ) {
        return args -> {
            // la contrainte CHECK de la colonne role est figee a la creation de la table :
            // ddl-auto=update ne la modifie jamais, il faut la resynchroniser avec l'enum.
            if (synchroniserContrainte) {
                resynchroniserContrainteRole(jdbcTemplate);
            }

            if (email == null || email.isBlank() || password == null || password.isBlank()) {
                return;
            }

            String emailNormalise = email.trim();

            if (userRepository.findByEmailAndDeletedAtIsNull(emailNormalise) != null) {
                return;
            }

            if (userRepository.countByRole(Role.SUPER_ADMIN) > 0) {
                log.warn(
                        "Un super administrateur existe deja : le bootstrap de {} est ignore.",
                        emailNormalise
                );
                return;
            }

            User superAdmin = User.builder()
                    .name("Super Administrateur")
                    .email(emailNormalise)
                    .password(passwordEncoder.encode(password))
                    .role(Role.SUPER_ADMIN)
                    .isActive(true)
                    .build();

            try {
                userRepository.saveAndFlush(superAdmin);
                log.info("Compte super administrateur cree pour {}.", emailNormalise);
            } catch (DataIntegrityViolationException ex) {
                log.error(
                        "Impossible de creer le compte super administrateur {}. "
                                + "Verifiez la contrainte {} sur la table users.",
                        emailNormalise,
                        CONTRAINTE_ROLE
                );
            }
        };
    }

    private void resynchroniserContrainteRole(JdbcTemplate jdbcTemplate) {
        String valeursAutorisees = Arrays.stream(Role.values())
                .map(role -> "'" + role.name() + "'")
                .collect(Collectors.joining(", "));

        try {
            jdbcTemplate.execute("ALTER TABLE users DROP CONSTRAINT IF EXISTS " + CONTRAINTE_ROLE);
            jdbcTemplate.execute(
                    "ALTER TABLE users ADD CONSTRAINT " + CONTRAINTE_ROLE
                            + " CHECK (role IN (" + valeursAutorisees + "))"
            );
            log.info("Contrainte {} synchronisee avec l'enum Role : {}.",
                    CONTRAINTE_ROLE, valeursAutorisees);
        } catch (DataAccessException ex) {
            // ne pas empecher l'application de demarrer si la base n'accepte pas le DDL
            log.warn("Impossible de resynchroniser la contrainte {} : {}",
                    CONTRAINTE_ROLE, ex.getMessage());
        }
    }
}
