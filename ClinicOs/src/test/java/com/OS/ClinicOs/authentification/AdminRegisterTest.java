package com.OS.ClinicOs.authentification;

import com.OS.ClinicOs.Security.jwt.JwtService;
import com.OS.ClinicOs.authentification.dto.AdminRegisterRequest;
import com.OS.ClinicOs.authentification.services.AdminRegister;
import com.OS.ClinicOs.medecin.entity.Medecin;
import com.OS.ClinicOs.medecin.repository.MedecinRepository;
import com.OS.ClinicOs.shared.exception.exception_per.AccountExisteException;
import com.OS.ClinicOs.user.entity.User;
import com.OS.ClinicOs.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminRegisterTest {

    @Mock private UserRepository userRepository;
    @Mock private JwtService jwtService;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private MedecinRepository medecinRepository;

    private AdminRegister service;

    @BeforeEach
    void setUp() {
        service = new AdminRegister(userRepository, jwtService, passwordEncoder, medecinRepository);
    }

    private AdminRegisterRequest request() {
        return new AdminRegisterRequest(
                "Dupont", "Jean", "Cardiologie", "ORD-001", "0600000000",
                "Biographie", 10, "Dr Dupont", "admin@test.com", "secret123"
        );
    }

    @Test
    void registerAdmin_creeUserEtMedecinEtRetourneLeToken() {
        when(userRepository.findByEmailAndDeletedAtIsNull("admin@test.com")).thenReturn(null);
        when(passwordEncoder.encode("secret123")).thenReturn("encoded");
        when(jwtService.generateJwtToken(any(User.class))).thenReturn("jwt-token");

        String result = service.RegisterAdmin(request());

        assertEquals("jwt-token", result);
        verify(medecinRepository).save(any(Medecin.class));
        verify(userRepository).save(any(User.class));

    }

    @Test
    void registerAdmin_compteExistant_lanceException() {
        when(userRepository.findByEmailAndDeletedAtIsNull("admin@test.com")).thenReturn(mock(User.class));

        assertThrows(AccountExisteException.class, () -> service.RegisterAdmin(request()));
        verify(medecinRepository, never()).save(any());
    }
}
