package com.OS.ClinicOs.chat.Repository;

import com.OS.ClinicOs.chat.Entity.Conversation;
import com.OS.ClinicOs.chat.Entity.Enum.TypeConversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ConversationRepository extends JpaRepository<Conversation, UUID> {

    // conversation d'un patient avec les medecins/secretaire d'un cabinet donne
    Optional<Conversation> findByCabinet_IdAndTypeAndPatient_Id(UUID cabinetId, TypeConversation type, UUID patientId);

    // canal interne (EQUIPE) d'un cabinet : pas de patient associe
    Optional<Conversation> findByCabinet_IdAndTypeAndPatientIsNull(UUID cabinetId, TypeConversation type);

    // toutes les conversations d'un cabinet (triees cote service)
    List<Conversation> findByCabinet_Id(UUID cabinetId);

    // toutes les conversations d'un patient (tous cabinets confondus)
    List<Conversation> findByPatient_Id(UUID patientId);
}
