package com.OS.ClinicOs.medecin.entity;

import com.OS.ClinicOs.avis.entity.Avis;
import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.dossiermedical.entity.Dossier_medical;
import com.OS.ClinicOs.dossiermedical.entity.Ordonnance;
import com.OS.ClinicOs.planning.entity.Disponibilite_Medcin;
import com.OS.ClinicOs.planning.entity.Indisponibilite;
import com.OS.ClinicOs.renezvous.entity.Rendezvous;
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
@Table(name = "medecin")
@SQLRestriction("deleted_at IS NULL")
@Getter @Setter
@AllArgsConstructor @NoArgsConstructor
@Builder
public class Medecin extends SoftDeletableEntity {

    @Id
    @UuidGenerator
    @GeneratedValue
    private UUID id;

    @Column(name = "nom")
    private String nom;

    @Column(name = "prenom")
    private String prenom;

    @Column(name = "specialite")
    private String specialite;

    @Column(name = "numero_order")
    private String numeroOrder;

    @Column(name = "teliphone")
    private String teliphone;

    @Column(name = "biographie")
    private String biographie;

    @Column(name = "annees_experience")
    private int anneesExperience;

    @OneToOne
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne
    @JoinColumn(name = "cabinet_id")
    private Cabinet cabinet;

    @OneToMany(mappedBy = "medecin")
    @Builder.Default
    private List<Disponibilite_Medcin> disponibilites = new ArrayList<>();

    @OneToMany(mappedBy = "medecin")
    @Builder.Default
    private List<Indisponibilite> indisponibilites = new ArrayList<>();

    @OneToMany(mappedBy = "medecin")
    @Builder.Default
    private List<Rendezvous> rendezvous = new ArrayList<>();

    @OneToMany(mappedBy = "medecin")
    @Builder.Default
    private List<Dossier_medical> dossiers = new ArrayList<>();

    @OneToMany(mappedBy = "medecin")
    @Builder.Default
    private List<Ordonnance> ordonnances = new ArrayList<>();

    @OneToMany(mappedBy = "medecin")
    @Builder.Default
    private List<Avis> avis = new ArrayList<>();

    @Column(name = "photo_url", length = 500)
    private String photoUrl;

    @CreationTimestamp
    private LocalDateTime CreatedAt;

    @UpdateTimestamp
    private LocalDateTime UpdatedAt;
}
