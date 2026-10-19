package com.OS.ClinicOs.abonnement.Entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "planabonnement")
@Setter @Getter
@AllArgsConstructor @NoArgsConstructor
@Builder
public class Plan_Abonnement {

    @Id
    @UuidGenerator
    @GeneratedValue
    private UUID id;

    private String name;
    private String code;
    private String description;
    private BigDecimal prixMensuel;
    private BigDecimal prixAnnuel;
    private int maxSecretaires;
    @Column(name = "maxpatient")
    private int maxPatients;
    private int maxRdvMensuels;
    private String fonctionnalites;
    private boolean actif;

    @OneToMany(mappedBy = "plan")
    @Builder.Default
    private List<Abonnement> abonnements = new ArrayList<>();
}
