package com.OS.ClinicOs.notification.entity;

import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.notification.entity.Enum.StatusNotification;
import com.OS.ClinicOs.notification.entity.Enum.TypeCanal;
import com.OS.ClinicOs.notification.entity.Enum.TypeNotification;
import com.OS.ClinicOs.shared.entity.SoftDeletableEntity;
import com.OS.ClinicOs.user.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.SQLRestriction;

import java.time.LocalDateTime;

@Entity
@Table(name = "notification")
@SQLRestriction("deleted_at IS NULL")
@Setter @Getter
@AllArgsConstructor @NoArgsConstructor
@Builder
public class Notification extends SoftDeletableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne
    @JoinColumn(name = "cabinet_id")
    private Cabinet cabinet;

    @Enumerated(EnumType.STRING)
    private TypeNotification type;

    private String titre;
    private String message;
    private Boolean lu;
    private LocalDateTime dateEnvoi;
    private LocalDateTime dateLecture;

    @Enumerated(EnumType.STRING)
    private TypeCanal canal;

    @Enumerated(EnumType.STRING)
    private StatusNotification status;
}
