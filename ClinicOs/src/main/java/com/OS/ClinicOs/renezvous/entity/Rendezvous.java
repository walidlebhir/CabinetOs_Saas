package com.OS.ClinicOs.renezvous.entity;

import com.OS.ClinicOs.avis.entity.Avis;
import com.OS.ClinicOs.dossiermedical.entity.Dossier_medical;
import com.OS.ClinicOs.medecin.entity.Medecin;
import com.OS.ClinicOs.patient.entity.Patient;
import com.OS.ClinicOs.renezvous.entity.Enum.Status_RendezVous;
import com.OS.ClinicOs.shared.entity.SoftDeletableEntity;
import com.OS.ClinicOs.user.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "rendezvous")
@SQLRestriction("deleted_at IS NULL")
@Setter @Getter
@AllArgsConstructor @NoArgsConstructor
@Builder
public class Rendezvous extends SoftDeletableEntity {

    @Id
    @GeneratedValue
    @UuidGenerator
    private UUID id;

    @ManyToOne
    @JoinColumn(name = "patient_id")
    private Patient patient;

    @ManyToOne
    @JoinColumn(name = "medecin_id")
    private Medecin medecin;

    @ManyToOne
    @JoinColumn(name = "cree_par_id")
    private User creePar;


    @OneToOne(mappedBy = "rendezvous")
    private Dossier_medical dossierMedical;

    @OneToOne(mappedBy = "rendezvous")
    private Avis avis;

    @Column(name = "date_rendezvous")
    private LocalDate dateRendezvous;

    @Column(name = "heur_debut")
    private LocalTime heureDebut;

    @Column(name = "heur_fin")
    private LocalTime heureFin;

    @Enumerated(EnumType.STRING)
    private Status_RendezVous status;

    private String motif;
    private String note_interne;


    @CreationTimestamp
    private LocalDateTime CreatedAt;

    @UpdateTimestamp
    private LocalDateTime UpdatedAt;
}
