package com.OS.ClinicOs.Jobs.Entity;


import com.OS.ClinicOs.cabinet.Entity.Cabinet;
import jakarta.persistence.Entity;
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
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "application")
@Getter @Setter
@AllArgsConstructor @NoArgsConstructor
@Builder
public class Applications {

    @Id
    @UuidGenerator
    @GeneratedValue
    private  UUID id ;

    @ManyToOne
    @JoinColumn(name = "job_offre_id")
    private JobOffres jobOffre;

    @ManyToOne
    @JoinColumn(name = "cabinet_id")
    private Cabinet cabinet;

    @ManyToOne
    @JoinColumn(name = "candidate_id")
    private CandidateProfil candidate;

    private String cv_url ;
    private String cover_littre ;
    private String status ;

    @OneToMany(mappedBy = "application")
    @Builder.Default
    private List<Interviews> interviews = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime applied_at ;

}
