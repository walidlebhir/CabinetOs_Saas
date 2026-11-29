package com.OS.ClinicOs.notification.repository;

import com.OS.ClinicOs.notification.entity.Enum.TypeNotification;
import com.OS.ClinicOs.notification.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface NotificationRepository extends JpaRepository<Notification , Long> {

    List<Notification> findByCabinetIdOrderByDateEnvoiDesc(UUID cabinetId);

    List<Notification> findByUserIdOrderByDateEnvoiDesc(UUID userId);

    List<Notification> findByCabinetIdAndTypeOrderByDateEnvoiDesc(UUID cabinetId, TypeNotification type);

}