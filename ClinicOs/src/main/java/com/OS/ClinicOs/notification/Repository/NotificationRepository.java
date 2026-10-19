package com.OS.ClinicOs.notification.Repository;

import com.OS.ClinicOs.notification.Entity.Enum.TypeNotification;
import com.OS.ClinicOs.notification.Entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface NotificationRepository extends JpaRepository<Notification , Long> {

    List<Notification> findByCabinetIdOrderByDateEnvoiDesc(UUID cabinetId);

    List<Notification> findByUserIdOrderByDateEnvoiDesc(UUID userId);

    List<Notification> findByCabinetIdAndTypeOrderByDateEnvoiDesc(UUID cabinetId, TypeNotification type);

}