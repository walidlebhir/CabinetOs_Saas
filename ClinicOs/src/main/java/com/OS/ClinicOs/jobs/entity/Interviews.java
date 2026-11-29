package com.OS.ClinicOs.jobs.entity;


import com.OS.ClinicOs.jobs.entity.Enum.StatusInterview;
import com.OS.ClinicOs.jobs.entity.Enum.TypeInterview;
import com.OS.ClinicOs.user.entity.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "interviews")
@Getter @Setter
@AllArgsConstructor @NoArgsConstructor
@Builder
public class Interviews {

    @Id
    @UuidGenerator
    @GeneratedValue
    private UUID id ;

    @ManyToOne
    @JoinColumn(name = "application_id")
    private Applications application;

    @ManyToOne
    @JoinColumn(name = "interviewer_id")
    private User interviewer;

    private LocalDateTime scheduledAt ;

    private Integer durationMinutes ;

    @Enumerated(EnumType.STRING)
    private TypeInterview type ;

    private String location ;

    @Enumerated(EnumType.STRING)
    private StatusInterview status ;

    @Column(columnDefinition = "TEXT")
    private String notes ;

    @Column(columnDefinition = "TEXT")
    private String feedback ;

    private Integer score ;

    @CreationTimestamp
    private LocalDateTime CreatedAt ;

    @UpdateTimestamp
    private LocalDateTime UpdatedAt ;

}
