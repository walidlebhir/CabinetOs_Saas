package com.OS.ClinicOs.dossiermedical.entity;

import com.OS.ClinicOs.shared.entity.SoftDeletableEntity;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Document appartenant au dossier de documents médicaux téléversé pour un
 * dossier médical. Chaque fichier du dossier est enregistré comme un document
 * distinct, ce qui permet de retrouver son nom d'origine, son type et son URL.
 */
@Entity
@Table(name = "document_medical")
@SQLRestriction("deleted_at IS NULL")
@Setter @Getter
@AllArgsConstructor @NoArgsConstructor
@Builder
public class DocumentMedical extends SoftDeletableEntity {

    @Id
    @GeneratedValue
    @UuidGenerator
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dossier_medical_id")
    private Dossier_medical dossierMedical;

    /** Nom d'origine du fichier, tel que fourni lors de l'upload. */
    @Column(nullable = false, length = 500)
    private String nom;

    /** Chemin relatif du fichier sur le disque (relatif à app.upload.dir). */
    @Column(name = "chemin", nullable = false, length = 500)
    private String chemin;

    /** URL publique du document, calculée avec FileStorageService.getUrlFor. */
    @Column(name = "url", length = 500)
    private String url;

    @Column(name = "content_type", length = 255)
    private String contentType;

    @Column(name = "taille")
    private Long taille;

    @CreationTimestamp
    private LocalDateTime CreatedAt;
}
