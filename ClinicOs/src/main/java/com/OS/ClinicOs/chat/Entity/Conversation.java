package com.OS.ClinicOs.chat.Entity;

import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.chat.Entity.Enum.TypeConversation;
import com.OS.ClinicOs.patient.entity.Patient;
import com.OS.ClinicOs.shared.entity.SoftDeletableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "chat_conversation")
@SQLRestriction("deleted_at IS NULL")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Conversation extends SoftDeletableEntity {

    @Id
    @GeneratedValue
    @UuidGenerator
    private UUID id;

    // cabinet auquel appartient la conversation (toujours renseigne)
    @ManyToOne
    @JoinColumn(name = "cabinet_id")
    private Cabinet cabinet;

    // type de conversation (patient-medecin, patient-secretaire ou equipe)
    @Enumerated(EnumType.STRING)
    private TypeConversation type;

    // patient concerne (null pour le canal interne EQUIPE)
    @ManyToOne
    @JoinColumn(name = "patient_id")
    private Patient patient;

    // date du dernier message : sert au tri et au resume cote interface
    @Column(name = "dernier_message_at")
    private LocalDateTime dernierMessageAt;

    @CreationTimestamp
    private LocalDateTime CreatedAt;

    @UpdateTimestamp
    private LocalDateTime UpdatedAt;
}
