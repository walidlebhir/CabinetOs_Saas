package com.OS.ClinicOs.user;

import com.OS.ClinicOs.shared.exception.exception_per.PersonnelleException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.Dto.ChangePasswordRequest;
import com.OS.ClinicOs.user.Entity.Enum.Role;
import com.OS.ClinicOs.user.Entity.User;
import com.OS.ClinicOs.user.Repository.UserRepository;
import com.OS.ClinicOs.user.Services.AcountService;
import com.OS.ClinicOs.user.Services.CustomUserDetailsService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class UserServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private PasswordEncoder passwordEncoder;

    private AcountService accountService;
    private CustomUserDetailsService userDetailsService;
    private UUID userId;

    @BeforeEach
    void setUp() {
        accountService = new AcountService(userRepository, passwordEncoder);
        userDetailsService = new CustomUserDetailsService(userRepository);
        userId = UUID.randomUUID();
    }

    private User user(String email, boolean active, Role role) {
        User user = mock(User.class);
        when(user.getId()).thenReturn(userId);
        when(user.getEmail()).thenReturn(email);
        when(user.getName()).thenReturn("User Test");
        when(user.getPassword()).thenReturn("encoded");
        when(user.getRole()).thenReturn(role);
        when(user.getIsActive()).thenReturn(active);
        return user;
    }

    @Test
    void deactivateAccount_desactiveLeCompte() {
        User user = user("user@test.com", true, Role.MEDECIN);
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));

        ResponseEntity<String> result = accountService.deactivateAccount(userId);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(user).setIsActive(false);
        verify(userRepository).save(user);
    }

    @Test
    void deactivateAccount_dejaDesactive_retourne400() {
        User user = user("user@test.com", false, Role.MEDECIN);
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));

        ResponseEntity<String> result = accountService.deactivateAccount(userId);

        assertEquals(HttpStatus.BAD_REQUEST, result.getStatusCode());
        verify(userRepository, never()).save(user);
    }

    @Test
    void deactivateAccount_utilisateurInexistant_lanceException() {
        when(userRepository.findById(userId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> accountService.deactivateAccount(userId));
    }

    @Test
    void activateAccount_activeLeCompte() {
        User user = user("user@test.com", false, Role.MEDECIN);
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));

        ResponseEntity<String> result = accountService.activateAccount(userId);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(user).setIsActive(true);
        verify(userRepository).save(user);
    }

    @Test
    void activateAccount_dejaActif_retourne400() {
        User user = user("user@test.com", true, Role.MEDECIN);
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));

        assertEquals(HttpStatus.BAD_REQUEST,
                accountService.activateAccount(userId).getStatusCode());
        verify(userRepository, never()).save(user);
    }

    @Test
    void activateAccount_utilisateurInexistant_lanceException() {
        when(userRepository.findById(userId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> accountService.activateAccount(userId));
    }

    @Test
    void changePassword_modifieLeMotDePasse() {
        User user = user("user@test.com", true, Role.MEDECIN);
        when(userRepository.findByEmailAndDeletedAtIsNull("user@test.com")).thenReturn(user);
        when(passwordEncoder.matches("ancien", "encoded")).thenReturn(true);
        when(passwordEncoder.encode("nouveau")).thenReturn("encoded2");

        ResponseEntity<String> result = accountService.changePassword(
                "user@test.com", new ChangePasswordRequest("ancien", "nouveau"));

        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(user).setPassword("encoded2");
        verify(userRepository).save(user);
    }

    @Test
    void changePassword_utilisateurInexistant_lanceException() {
        when(userRepository.findByEmailAndDeletedAtIsNull("user@test.com")).thenReturn(null);

        assertThrows(RessourceNotFoundException.class, () -> accountService.changePassword(
                "user@test.com", new ChangePasswordRequest("ancien", "nouveau")));
    }

    @Test
    void changePassword_motDePasseNul_lanceException() {
        User user = user("user@test.com", true, Role.MEDECIN);
        when(userRepository.findByEmailAndDeletedAtIsNull("user@test.com")).thenReturn(user);

        assertThrows(PersonnelleException.class, () -> accountService.changePassword(
                "user@test.com", new ChangePasswordRequest(null, "nouveau")));
    }

    @Test
    void changePassword_motDePasseActuelIncorrect_lanceException() {
        User user = user("user@test.com", true, Role.MEDECIN);
        when(userRepository.findByEmailAndDeletedAtIsNull("user@test.com")).thenReturn(user);
        when(passwordEncoder.matches("ancien", "encoded")).thenReturn(false);

        assertThrows(PersonnelleException.class, () -> accountService.changePassword(
                "user@test.com", new ChangePasswordRequest("ancien", "nouveau")));
    }

    @Test
    void changePassword_nouveauTropCourt_lanceException() {
        User user = user("user@test.com", true, Role.MEDECIN);
        when(userRepository.findByEmailAndDeletedAtIsNull("user@test.com")).thenReturn(user);
        when(passwordEncoder.matches("ancien", "encoded")).thenReturn(true);

        assertThrows(PersonnelleException.class, () -> accountService.changePassword(
                "user@test.com", new ChangePasswordRequest("ancien", "123")));
    }

    @Test
    void changePassword_nouveauIdentiqueALAncien_lanceException() {
        User user = user("user@test.com", true, Role.MEDECIN);
        when(userRepository.findByEmailAndDeletedAtIsNull("user@test.com")).thenReturn(user);
        when(passwordEncoder.matches("ancien", "encoded")).thenReturn(true);

        assertThrows(PersonnelleException.class, () -> accountService.changePassword(
                "user@test.com", new ChangePasswordRequest("ancien", "ancien")));
    }

    @Test
    void loadUserByUsername_retourneLesDetailsUtilisateur() {
        User user = user("user@test.com", true, Role.ADMIN);
        when(userRepository.findByEmailAndDeletedAtIsNull("user@test.com")).thenReturn(user);

        UserDetails result = userDetailsService.loadUserByUsername("user@test.com");

        assertEquals("user@test.com", result.getUsername());
        assertEquals("encoded", result.getPassword());
        assertTrue(result.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN")));
    }

    @Test
    void loadUserByUsername_utilisateurInexistant_lanceException() {
        when(userRepository.findByEmailAndDeletedAtIsNull("user@test.com")).thenReturn(null);

        assertThrows(UsernameNotFoundException.class,
                () -> userDetailsService.loadUserByUsername("user@test.com"));
    }
}
