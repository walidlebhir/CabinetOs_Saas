package com.OS.ClinicOs.audit;

import com.OS.ClinicOs.audit.Api.AuditApi;
import com.OS.ClinicOs.audit.Infra.Entity.AuditLog;
import com.OS.ClinicOs.audit.Infra.Entity.Enum.Action;
import com.OS.ClinicOs.audit.Services.AuditService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuditApiTest {

    @Mock private AuditService auditService;

    private AuditApi auditApi;

    @BeforeEach
    void setUp() {
        auditApi = new AuditApi(auditService);
    }

    @Test
    void getAllAuditLogs_delegue() {
        List<AuditLog> logs = List.of(mock(AuditLog.class));
        when(auditService.getAllAuditLogs()).thenReturn(logs);

        assertSame(logs, auditApi.GetAllAuditLogs());
        verify(auditService).getAllAuditLogs();
    }

    @Test
    void getAuditLogsByUser_delegue() {
        UUID userId = UUID.randomUUID();
        List<AuditLog> logs = List.of(mock(AuditLog.class));
        when(auditService.getAuditLogsByUser(userId)).thenReturn(logs);

        assertSame(logs, auditApi.GetAuditLogsByUser(userId));
        verify(auditService).getAuditLogsByUser(userId);
    }

    @Test
    void getAuditLogsByCabinet_delegue() {
        UUID cabinetId = UUID.randomUUID();
        List<AuditLog> logs = List.of(mock(AuditLog.class));
        when(auditService.getAuditLogsByCabinet(cabinetId)).thenReturn(logs);

        assertSame(logs, auditApi.GetAuditLogsByCabinet(cabinetId));
        verify(auditService).getAuditLogsByCabinet(cabinetId);
    }

    @Test
    void getAuditLogsByAction_delegue() {
        List<AuditLog> logs = List.of(mock(AuditLog.class));
        when(auditService.getAuditLogsByAction(Action.DELETE)).thenReturn(logs);

        assertSame(logs, auditApi.GetAuditLogsByAction(Action.DELETE));
        verify(auditService).getAuditLogsByAction(Action.DELETE);
    }
}
