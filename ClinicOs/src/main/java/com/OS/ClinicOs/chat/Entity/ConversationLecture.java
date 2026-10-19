package com.OS.ClinicOs.chat.Entity;

import com.OS.ClinicOs.user.Entity.User;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(
        name = "chat_lecture",
        uniqueConstraints = @UniqueConstraint(columnNames = {"conversation_id", "user_id"})
)
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ConversationLecture {

    @Id
    @GeneratedValue
    @UuidGenerator
    private UUID id;

    // conversation suivie par l'utilisateur
    @ManyToOne
    @JoinColumn(name = "conversation_id")
    private Conversation conversation;

    // utilisateur concerne par la lecture
    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    // date de la derniere lecture : les messages posterieurs sont non lus
    private LocalDateTime dernierLuAt;
}
