package com.OS.ClinicOs.chat.Repository;

import com.OS.ClinicOs.chat.Entity.Message;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MessageRepository extends JpaRepository<Message, UUID> {

    // messages d'une conversation, du plus recent au plus ancien (pagination)
    Page<Message> findByConversation_IdOrderByEnvoyeAtDesc(UUID conversationId, Pageable pageable);

    // dernier message d'une conversation (apercu dans la liste)
    Optional<Message> findFirstByConversation_IdOrderByEnvoyeAtDesc(UUID conversationId);

    // nombre total de messages recus (hors messages envoyes par l'utilisateur)
    long countByConversation_IdAndExpediteur_IdNot(UUID conversationId, UUID userId);

    // nombre de messages recus depuis la derniere lecture (hors messages envoyes par l'utilisateur)
    long countByConversation_IdAndEnvoyeAtAfterAndExpediteur_IdNot(
            UUID conversationId,
            LocalDateTime after,
            UUID userId
    );
}
