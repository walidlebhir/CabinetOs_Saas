package com.OS.ClinicOs.Jobs.Entity;


import com.OS.ClinicOs.user.Entity.User;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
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

    @OneToOne
    @JoinColumn(name = "user_id")
    private User user;

    private String specialite ;
    private String city ;
    private String experienec_year ;

    private String cv_url ;
    private String bio ;

    @OneToMany(mappedBy = "candidate")
    @Builder.Default
    private List<Applications> applications = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime CreatedAt ;



}
