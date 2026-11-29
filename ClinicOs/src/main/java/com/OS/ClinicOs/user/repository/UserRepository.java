package com.OS.ClinicOs.user.repository;

import com.OS.ClinicOs.user.entity.User;
import com.OS.ClinicOs.user.entity.Enum.Role;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

public interface UserRepository extends JpaRepository<User , UUID> {

    User findByEmail(String email) ;

    User findByEmailIgnoreCaseAndDeletedAtIsNullAndIsActiveTrue(String email);

    User findByEmailAndDeletedAtIsNull(String email) ;

    User findByEmailAndDeletedAtIsNullAndIsActiveTrue(String email) ;

    long countByRole(Role role);

    long countByIsActiveTrue();

    long countByIsActiveFalse();

    // listing plateforme pagine : jointure sur le profil medecin pour eviter un N+1.
    // les secretaires et admins n'etant pas lies a un medecin, leur cabinet
    // est resolu cote service en une seule requete supplementaire.
    // NB : CAST(... AS text) obligatoire, sans quoi PostgreSQL resout le parametre
    // en bytea et la requete echoue avec "function lower(bytea) does not exist".
    // Les JOIN FETCH portent sur des associations to-one uniquement : la pagination
    // reste donc executee en base. Ajouter un fetch sur une collection ici
    // ferait repasser Hibernate en pagination en memoire.
    @Query("""
            SELECT u FROM User u
            LEFT JOIN FETCH u.medecin m
            LEFT JOIN FETCH m.cabinet c
            WHERE (:role IS NULL OR u.role = :role)
              AND (:actif IS NULL OR u.isActive = :actif)
              AND (:recherche IS NULL
                   OR LOWER(u.name) LIKE '%' || LOWER(CAST(:recherche AS text)) || '%'
                   OR LOWER(u.email) LIKE '%' || LOWER(CAST(:recherche AS text)) || '%')
            """)
    Page<User> searchForAdmin(
            @Param("role") Role role,
            @Param("actif") Boolean actif,
            @Param("recherche") String recherche,
            Pageable pageable
    );
}
