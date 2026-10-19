package com.OS.ClinicOs.user;

import com.OS.ClinicOs.shared.exception.exception_per.PersonnelleException;
import com.OS.ClinicOs.user.Api.AccountController;
import com.OS.ClinicOs.user.Api.UserAdminController;
import com.OS.ClinicOs.user.Dto.ChangePasswordRequest;
import com.OS.ClinicOs.user.Services.AcountService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class UserControllerTest {

    @Mock private AcountService accountService;

    private AccountController accountController;
    private UserAdminController adminController;

    @BeforeEach
    void setUp() {
        accountController = new AccountController(accountService);
        adminController = new UserAdminController(accountService);
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(new UsernamePasswordAuthenticationToken(
                "user@test.com", null, List.of()));
        SecurityContextHolder.setContext(context);
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void changePassword_delegueAuService() {
        ChangePasswordRequest request = new ChangePasswordRequest("ancien", "nouveau");
        ResponseEntity<String> response = ResponseEntity.ok("ok");
        when(accountService.changePassword("user@test.com", request)).thenReturn(response);

        assertSame(response, accountController.ChangePassword(request));
        verify(accountService).changePassword("user@test.com", request);
    }

    @Test
    void changePassword_sansAuthentification_lanceException() {
        SecurityContextHolder.clearContext();

        assertThrows(PersonnelleException.class,
                () -> accountController.ChangePassword(new ChangePasswordRequest("a", "b")));
    }

    @Test
    void deactivateAccount_delegueAuService() {
        UUID id = UUID.randomUUID();
        ResponseEntity<String> response = ResponseEntity.ok("desactive");
        when(accountService.deactivateAccount(id)).thenReturn(response);

        assertSame(response, adminController.DeactivateAccount(id));
        verify(accountService).deactivateAccount(id);
    }

    @Test
    void activateAccount_delegueAuService() {
        UUID id = UUID.randomUUID();
        ResponseEntity<String> response = ResponseEntity.ok("active");
        when(accountService.activateAccount(id)).thenReturn(response);

        assertSame(response, adminController.ActivateAccount(id));
        verify(accountService).activateAccount(id);
    }

    @Test
    void changePassword_authentificationNonAuthentifiee_lanceException() {
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(new UsernamePasswordAuthenticationToken("user@test.com", null));
        SecurityContextHolder.setContext(context);

        assertThrows(PersonnelleException.class,
                () -> accountController.ChangePassword(new ChangePasswordRequest("a", "b")));
    }

    @Test
    void changePassword_authentificationSansNom_lanceException() {
        org.springframework.security.core.Authentication authentication =
                mock(org.springframework.security.core.Authentication.class);
        when(authentication.isAuthenticated()).thenReturn(true);
        when(authentication.getName()).thenReturn(null);
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);

        assertThrows(PersonnelleException.class,
                () -> accountController.ChangePassword(new ChangePasswordRequest("a", "b")));
    }
}
