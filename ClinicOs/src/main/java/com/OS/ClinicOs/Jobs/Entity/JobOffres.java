package com.OS.ClinicOs.Jobs.Entity;


import com.OS.ClinicOs.Jobs.Entity.Enum.ContraType;
import com.OS.ClinicOs.Jobs.Entity.Enum.Status;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.DateTimeException;
import java.time.LocalDateTime;
import java.util.Date;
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
    private  UUID cabinetId ;
    private UUID createdBy ;
    private  String titre ;
    private  String description ;
    private String specialite ;
    private ContraType contrattype ;
    private String city ;
    private Status status ;
    private Date deadline ;

    @CreationTimestamp
    private LocalDateTime CreatedAt ;



}
