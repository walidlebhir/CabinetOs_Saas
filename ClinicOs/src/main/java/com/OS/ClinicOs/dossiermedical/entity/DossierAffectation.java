package com.OS.ClinicOs.dossiermedical.entity;

import com.OS.ClinicOs.dossiermedical.entity.Enum.StatutAffectation;
import com.OS.ClinicOs.patient.entity.Patient;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "dossier_affectation")
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class DossierAffectation {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "dossier_id", nullable = false, unique = true)
    private Dossier_medical dossier;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient destinataire;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private StatutAffectation statut = StatutAffectation.EN_ATTENTE;

    @CreationTimestamp
    private LocalDateTime createdAt;
    private LocalDateTime decidedAt;
}
