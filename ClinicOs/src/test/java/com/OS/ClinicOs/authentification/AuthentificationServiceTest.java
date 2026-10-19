package com.OS.ClinicOs.authentification;

import com.OS.ClinicOs.Security.Jwt.JwtService;
import com.OS.ClinicOs.authentification.Dto.LoginRequest;
import com.OS.ClinicOs.authentification.Dto.LoginResponse;
import com.OS.ClinicOs.authentification.Dto.RegisterRequest;
import com.OS.ClinicOs.authentification.Entity.Refresh_Token;
import com.OS.ClinicOs.authentification.Repository.RefreshTokenRepository;
import com.OS.ClinicOs.authentification.Services.AuthentificationService;
import com.OS.ClinicOs.patient.Entity.Patient;
import com.OS.ClinicOs.patient.Repository.PatientRepository;
import com.OS.ClinicOs.shared.exception.exception_per.AccountDesactiveException;
import com.OS.ClinicOs.shared.exception.exception_per.AccountExisteException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.Entity.User;
import com.OS.ClinicOs.user.Repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthentificationServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private JwtService jwtService;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private AuthenticationManager authenticationManager;
    @Mock private PatientRepository patientRepository;
    @Mock private RefreshTokenRepository refreshTokenRepository;

    private AuthentificationService service;

    @BeforeEach
    void setUp() {
        service = new AuthentificationService(
                userRepository,
                jwtService,
                passwordEncoder,
                authenticationManager,
                patientRepository,
                refreshTokenRepository
        );
    }

    @Test
    void register_creeUtilisateurEtPatientEtRetourneLeToken() {
        RegisterRequest request = new RegisterRequest("Jean", "jean@test.com", "secret123");
        when(userRepository.findByEmailAndDeletedAtIsNull("jean@test.com")).thenReturn(null);
        when(passwordEncoder.encode("secret123")).thenReturn("encoded");
        when(jwtService.generateJwtToken(any(User.class))).thenReturn("jwt-token");

        String result = service.register(request);

        assertEquals("jwt-token", result);
        verify(userRepository).save(any(User.class));
        verify(patientRepository).save(any(Patient.class));
    }

    @Test
    void register_compteExistant_lanceException() {
        RegisterRequest request = new RegisterRequest("Jean", "jean@test.com", "secret123");
        when(userRepository.findByEmailAndDeletedAtIsNull("jean@test.com")).thenReturn(mock(User.class));

        assertThrows(AccountExisteException.class, () -> service.register(request));
        verify(userRepository, never()).save(any());
    }

    @Test
    void login_retourneAccessEtRefreshToken() {
        LoginRequest request = new LoginRequest("jean@test.com", "secret123");
        Authentication authentication = mock(Authentication.class);
        when(authenticationManager.authenticate(any())).thenReturn(authentication);
        User user = mock(User.class);
        when(user.getIsActive()).thenReturn(true);
        when(userRepository.findByEmailAndDeletedAtIsNull("jean@test.com")).thenReturn(user);
        when(jwtService.generateJwtToken(user)).thenReturn("access-token");
        when(passwordEncoder.encode(anyString())).thenReturn("hashed-refresh");

        LoginResponse result = service.login(request, "127.0.0.1");

        assertNotNull(result);
        assertEquals("access-token", result.access_token());
        assertNotNull(result.refresh_token());
        verify(refreshTokenRepository).save(any(Refresh_Token.class));
    }

    @Test
    void login_utilisateurInexistant_lanceException() {
        LoginRequest request = new LoginRequest("inconnu@test.com", "secret123");
        when(authenticationManager.authenticate(any())).thenReturn(mock(Authentication.class));
        when(userRepository.findByEmailAndDeletedAtIsNull("inconnu@test.com")).thenReturn(null);

        assertThrows(RessourceNotFoundException.class, () -> service.login(request, "127.0.0.1"));
    }

    @Test
    void login_compteDesactive_lanceException() {
        LoginRequest request = new LoginRequest("jean@test.com", "secret123");
        when(authenticationManager.authenticate(any())).thenReturn(mock(Authentication.class));
        User user = mock(User.class);
        when(user.getIsActive()).thenReturn(false);
        when(userRepository.findByEmailAndDeletedAtIsNull("jean@test.com")).thenReturn(user);

        assertThrows(AccountDesactiveException.class, () -> service.login(request, "127.0.0.1"));
        verify(refreshTokenRepository, never()).save(any());
    }

    @Test
    void login_utiliseLesIdentifiantsFournis() {
        LoginRequest request = new LoginRequest("jean@test.com", "secret123");
        when(authenticationManager.authenticate(any())).thenReturn(mock(Authentication.class));
        User user = mock(User.class);
        when(user.getIsActive()).thenReturn(true);
        when(userRepository.findByEmailAndDeletedAtIsNull(eq("jean@test.com"))).thenReturn(user);
        when(jwtService.generateJwtToken(user)).thenReturn("access");
        when(passwordEncoder.encode(anyString())).thenReturn("hash");

        service.login(request, "10.0.0.1");

        verify(authenticationManager).authenticate(any());
        verify(refreshTokenRepository).save(any(Refresh_Token.class));
    }
}
