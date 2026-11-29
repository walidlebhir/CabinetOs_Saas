package com.OS.ClinicOs.jobs.entity;


import com.OS.ClinicOs.jobs.entity.Enum.ContraType;
import com.OS.ClinicOs.jobs.entity.Enum.Status;
import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.user.entity.User;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "joboofre")
@Getter @Setter
@AllArgsConstructor @NoArgsConstructor
@Builder
public class JobOffres {

    @Id
    @UuidGenerator
    @GeneratedValue
    private UUID id ;

    @ManyToOne
    @JoinColumn(name = "cabinet_id")
    private Cabinet cabinet;

    @ManyToOne
    @JoinColumn(name = "created_by")
    private User createdBy;

    private  String titre ;
    private  String description ;
    private String specialite ;

    @Enumerated(EnumType.STRING)
    private ContraType contrattype ;

    private String city ;

    @Enumerated(EnumType.STRING)
    private Status status ;

    private Date deadline ;

    @OneToMany(mappedBy = "jobOffre")
    @Builder.Default
    private List<Applications> applications = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime CreatedAt ;



}
