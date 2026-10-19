package com.OS.ClinicOs.Jobs.Entity;


import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "Candidateprofil")
@AllArgsConstructor @NoArgsConstructor
@Getter @Setter
@Builder
public class CandidateProfil {

    @Id
    @UuidGenerator
    @GeneratedValue
    private UUID id ;

    private UUID userId ;

    private String specialite ;
    private String city ;
    private String experienec_year ;

    private String cv_url ;
    private String bio ;


    @CreationTimestamp
    private LocalDateTime CreatedAt ;



}
