package com.OS.ClinicOs.authentification;

import com.OS.ClinicOs.authentification.Dto.AdminRegisterRequest;
import com.OS.ClinicOs.authentification.Dto.LoginRequest;
import com.OS.ClinicOs.authentification.Dto.LoginResponse;
import com.OS.ClinicOs.authentification.Dto.RegisterRequest;
import com.OS.ClinicOs.authentification.Services.AdminRegister;
import com.OS.ClinicOs.authentification.Services.AuthentificationService;
import com.OS.ClinicOs.authentification.api.Controllers.AuthController;
import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    @Mock private AuthentificationService authentificationService;
    @Mock private AdminRegister adminRegister;

    private AuthController controller;

    @BeforeEach
    void setUp() {
        controller = new AuthController(authentificationService, adminRegister);
    }

    @Test
    void register_delegueAuService() {
        RegisterRequest request = new RegisterRequest("Jean", "jean@test.com", "secret123");
        when(authentificationService.register(request)).thenReturn("token");

        assertEquals("token", controller.RegisterMethode(request));
        verify(authentificationService).register(request);
    }

    @Test
    void login_transmetLAdresseIpAuService() {
        LoginRequest request = new LoginRequest("jean@test.com", "secret123");
        LoginResponse response = mock(LoginResponse.class);
        HttpServletRequest servletRequest = mock(HttpServletRequest.class);
        when(servletRequest.getRemoteAddr()).thenReturn("127.0.0.1");
        when(authentificationService.login(request, "127.0.0.1")).thenReturn(response);

        assertSame(response, controller.Loginmethode(request, servletRequest));
        verify(authentificationService).login(request, "127.0.0.1");
    }

    @Test
    void registerAdmin_delegueAuService() {
        AdminRegisterRequest request = mock(AdminRegisterRequest.class);
        when(adminRegister.RegisterAdmin(request)).thenReturn("admin-token");

        assertEquals("admin-token", controller.RegisterAdmin(request));
        verify(adminRegister).RegisterAdmin(request);
    }
}
