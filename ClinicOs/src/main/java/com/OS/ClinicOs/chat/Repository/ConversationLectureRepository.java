package com.OS.ClinicOs.chat.Repository;

import com.OS.ClinicOs.chat.Entity.ConversationLecture;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ConversationLectureRepository extends JpaRepository<ConversationLecture, UUID> {

    // etat de lecture d'une conversation pour un utilisateur donne
    Optional<ConversationLecture> findByConversation_IdAndUser_Id(UUID conversationId, UUID userId);
}
