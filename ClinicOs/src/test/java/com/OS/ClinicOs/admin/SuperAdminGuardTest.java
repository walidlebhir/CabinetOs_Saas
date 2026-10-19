package com.OS.ClinicOs.admin;

import com.OS.ClinicOs.admin.services.SuperAdminGuard;
import com.OS.ClinicOs.shared.exception.exception_per.AccesInterditException;
import com.OS.ClinicOs.user.Entity.User;
import com.OS.ClinicOs.user.Entity.Enum.Role;
import com.OS.ClinicOs.user.Repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UserDetails;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SuperAdminGuardTest {

    @Mock private UserRepository userRepository;

    private SuperAdminGuard guard;

    @BeforeEach
    void setUp() {
        guard = new SuperAdminGuard(userRepository);
    }

    @Test
    void verifier_utilisateurNull_lanceAccesInterdit() {
        assertThrows(AccesInterditException.class, () -> guard.verifier(null));
    }

    @Test
    void verifier_utilisateurIntrouvable_lanceAccesInterdit() {
        UserDetails userConnecte = mock(UserDetails.class);
        when(userConnecte.getUsername()).thenReturn("inconnu@test.com");
        when(userRepository.findByEmailAndDeletedAtIsNull("inconnu@test.com")).thenReturn(null);

        assertThrows(AccesInterditException.class, () -> guard.verifier(userConnecte));
    }

    @Test
    void verifier_roleNonSuperAdmin_lanceAccesInterdit() {
        UserDetails userConnecte = mock(UserDetails.class);
        when(userConnecte.getUsername()).thenReturn("medecin@test.com");
        User user = mock(User.class);
        when(user.getRole()).thenReturn(Role.MEDECIN);
        when(userRepository.findByEmailAndDeletedAtIsNull("medecin@test.com")).thenReturn(user);

        assertThrows(AccesInterditException.class, () -> guard.verifier(userConnecte));
    }

    @Test
    void verifier_superAdmin_neLanceRien() {
        UserDetails userConnecte = mock(UserDetails.class);
        when(userConnecte.getUsername()).thenReturn("super@test.com");
        User user = mock(User.class);
        when(user.getRole()).thenReturn(Role.SUPER_ADMIN);
        when(userRepository.findByEmailAndDeletedAtIsNull("super@test.com")).thenReturn(user);

        assertDoesNotThrow(() -> guard.verifier(userConnecte));
    }
}
