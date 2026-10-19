package com.OS.ClinicOs.Security;

import com.OS.ClinicOs.Security.Jwt.JwtService;
import com.OS.ClinicOs.user.Entity.Enum.Role;
import com.OS.ClinicOs.user.Entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Date;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class JwtServiceTest {

    private JwtService jwtService;
    private User user;

    @BeforeEach
    void setUp() {
        String secret = Base64.getEncoder().encodeToString(
                "0123456789abcdef0123456789abcdef".getBytes(StandardCharsets.UTF_8));
        jwtService = new JwtService(secret, 3_600_000L);
        user = mock(User.class);
        when(user.getEmail()).thenReturn("user@test.com");
        when(user.getRole()).thenReturn(Role.MEDECIN);
    }

    @Test
    void generateJwtToken_genereUnTokenValide() {
        String token = jwtService.generateJwtToken(user);

        assertNotNull(token);
        assertEquals("user@test.com", jwtService.extractEmail(token));
        assertTrue(jwtService.isTokenValid(token, "user@test.com"));
    }

    @Test
    void generateJwtToken_contientLeRole() {
        String token = jwtService.generateJwtToken(user);

        String role = jwtService.extractClaim(token, claims -> claims.get("role", String.class));

        assertEquals("MEDECIN", role);
    }

    @Test
    void extractExpiration_retourneUneDateFuture() {
        String token = jwtService.generateJwtToken(user);

        Date expiration = jwtService.extractExpiration(token);

        assertTrue(expiration.after(new Date()));
    }

    @Test
    void isTokenValid_emailDifferent_retourneFaux() {
        String token = jwtService.generateJwtToken(user);

        assertFalse(jwtService.isTokenValid(token, "autre@test.com"));
    }

    @Test
    void isTokenValid_tokenExpire_lanceException() {
        String secret = Base64.getEncoder().encodeToString(
                "0123456789abcdef0123456789abcdef".getBytes(StandardCharsets.UTF_8));
        JwtService expire = new JwtService(secret, -1_000L);
        String token = expire.generateJwtToken(user);

        assertThrows(ExpiredJwtException.class,
                () -> expire.isTokenValid(token, "user@test.com"));
    }

    @Test
    void extractClaim_fonctionPersonnalisee() {
        String token = jwtService.generateJwtToken(user);

        String subject = jwtService.extractClaim(token, Claims::getSubject);

        assertEquals("user@test.com", subject);
    }
}
