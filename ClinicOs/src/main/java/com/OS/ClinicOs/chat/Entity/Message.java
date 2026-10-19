package com.OS.ClinicOs.chat.Entity;

import com.OS.ClinicOs.shared.entity.SoftDeletableEntity;
import com.OS.ClinicOs.user.Entity.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "chat_message")
@SQLRestriction("deleted_at IS NULL")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Message extends SoftDeletableEntity {

    @Id
    @GeneratedValue
    @UuidGenerator
    private UUID id;

    // conversation a laquelle appartient le message
    @ManyToOne
    @JoinColumn(name = "conversation_id")
    private Conversation conversation;

    // utilisateur qui a envoye le message
    @ManyToOne
    @JoinColumn(name = "expediteur_id")
    private User expediteur;

    // contenu textuel du message
    @Column(columnDefinition = "TEXT")
    private String contenu;

    // date d'envoi du message
    @CreationTimestamp
    private LocalDateTime envoyeAt;
}
