package com.OS.ClinicOs.audit;

import com.OS.ClinicOs.audit.Infra.Entity.AuditLog;
import com.OS.ClinicOs.audit.Infra.Entity.Enum.Action;
import com.OS.ClinicOs.audit.Infra.Repository.AuditLogRepository;
import com.OS.ClinicOs.audit.Services.AuditService;
import com.OS.ClinicOs.user.Repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuditServiceTest {

    @Mock private AuditLogRepository auditLogRepository;
    @Mock private UserRepository userRepository;

    private AuditService service;

    @BeforeEach
    void setUp() {
        service = new AuditService(auditLogRepository, userRepository);
        SecurityContextHolder.clearContext();
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void getAllAuditLogs_retourneLesLogs() {
        List<AuditLog> logs = List.of(mock(AuditLog.class));
        when(auditLogRepository.findAllByOrderByCreatedAtDesc()).thenReturn(logs);

        assertEquals(logs, service.getAllAuditLogs());
    }

    @Test
    void getAuditLogsByUser_retourneLesLogs() {
        UUID userId = UUID.randomUUID();
        List<AuditLog> logs = List.of(mock(AuditLog.class));
        when(auditLogRepository.findByUser_Id(userId)).thenReturn(logs);

        assertEquals(logs, service.getAuditLogsByUser(userId));
    }

    @Test
    void getAuditLogsByCabinet_retourneLesLogs() {
        UUID cabinetId = UUID.randomUUID();
        List<AuditLog> logs = List.of(mock(AuditLog.class));
        when(auditLogRepository.findByCabinet_Id(cabinetId)).thenReturn(logs);

        assertEquals(logs, service.getAuditLogsByCabinet(cabinetId));
    }

    @Test
    void getAuditLogsByAction_retourneLesLogs() {
        List<AuditLog> logs = List.of(mock(AuditLog.class));
        when(auditLogRepository.findByAction(Action.CREATE)).thenReturn(logs);

        assertEquals(logs, service.getAuditLogsByAction(Action.CREATE));
    }

    @Test
    void saveAuditLog_sansAuthentificationSauvegardeUnLogAnonyme() {
        AuditLog saved = mock(AuditLog.class);
        when(auditLogRepository.save(any(AuditLog.class))).thenReturn(saved);

        AuditLog result = service.saveAuditLog(Action.READ, "Patient", "consultation");

        assertNotNull(result);
        ArgumentCaptor<AuditLog> captor = ArgumentCaptor.forClass(AuditLog.class);
        verify(auditLogRepository).save(captor.capture());
        assertNull(captor.getValue().getUser());
    }

    @Test
    void saveAuditLog_avecAuthentificationRattacheLUtilisateur() {
        Authentication authentication = mock(Authentication.class);
        when(authentication.isAuthenticated()).thenReturn(true);
        when(authentication.getName()).thenReturn("medecin@test.com");
        when(authentication.getPrincipal()).thenReturn("medecin@test.com");
        SecurityContextHolder.getContext().setAuthentication(authentication);

        com.OS.ClinicOs.user.Entity.User user = mock(com.OS.ClinicOs.user.Entity.User.class);
        when(userRepository.findByEmailAndDeletedAtIsNull("medecin@test.com")).thenReturn(user);
        when(auditLogRepository.save(any(AuditLog.class))).thenAnswer(invocation -> invocation.getArgument(0));

        AuditLog result = service.saveAuditLog(Action.UPDATE, "Cabinet", "mise a jour");

        assertEquals(user, result.getUser());
        verify(userRepository).findByEmailAndDeletedAtIsNull("medecin@test.com");
    }
}
