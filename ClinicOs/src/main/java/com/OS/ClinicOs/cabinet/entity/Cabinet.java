package com.OS.ClinicOs.cabinet.entity;

import com.OS.ClinicOs.abonnement.entity.Abonnement;
import com.OS.ClinicOs.abonnement.entity.Paiement;
import com.OS.ClinicOs.audit.Infra.Entity.AuditLog;
import com.OS.ClinicOs.cabinet.entity.Enum.Status;
import com.OS.ClinicOs.medecin.entity.Medecin;
import com.OS.ClinicOs.shared.entity.SoftDeletableEntity;
import com.OS.ClinicOs.user.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "cabinet")
@SQLRestriction("deleted_at IS NULL")
@Setter @Getter
@AllArgsConstructor @NoArgsConstructor
@Builder
public class Cabinet extends SoftDeletableEntity {

    @Id
    @GeneratedValue
    @UuidGenerator
    private UUID id;

    @Column(name = "nom")
    private String nom;

    @Column(name = "specialite")
    private String specialite;

    private String ville;

    private String localisation ;

    private  Double latitude ;
    private  Double longitude ;

    @Column(name = "email_smtp_host")
    private String emailSmtpHost;

    @Column(name = "email_smtp_port")
    private Integer emailSmtpPort;

    @Column(name = "email_username")
    private String emailUsername;

    @Column(name = "email_password")
    private String emailPassword;

    @Column(name = "email_from_name")
    private String emailFromName;

    @Column(name = "email_enabled")
    @Builder.Default
    private Boolean emailEnabled = false;

    @Enumerated(EnumType.STRING)
    private Status status;

    @ManyToOne
    @JoinColumn(name = "admin_id")
    private User admin;

    @OneToMany(mappedBy = "cabinet")
    @Builder.Default
    private List<Medecin> medecins = new ArrayList<>();

    @OneToMany(mappedBy = "cabinet")
    @Builder.Default
    private List<Abonnement> abonnements = new ArrayList<>();

    @OneToMany(mappedBy = "cabinet")
    @Builder.Default
    private List<Paiement> paiements = new ArrayList<>();

    @OneToMany(mappedBy = "cabinet")
    @Builder.Default
    private List<AuditLog> auditLogs = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
