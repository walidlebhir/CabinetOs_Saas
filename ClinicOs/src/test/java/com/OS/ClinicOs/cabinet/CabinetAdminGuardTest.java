package com.OS.ClinicOs.cabinet;

import com.OS.ClinicOs.cabinet.Entity.Cabinet;
import com.OS.ClinicOs.cabinet.Repository.CabinetRepository;
import com.OS.ClinicOs.cabinet.Services.CabinetAdminGuard;
import com.OS.ClinicOs.shared.exception.exception_per.AccesInterditException;
import com.OS.ClinicOs.user.Entity.User;
import com.OS.ClinicOs.user.Entity.Enum.Role;
import com.OS.ClinicOs.user.Repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class CabinetAdminGuardTest {

    @Mock private UserRepository userRepository;
    @Mock private CabinetRepository cabinetRepository;

    private CabinetAdminGuard guard;
    private UserDetails userConnecte;
    private UUID cabinetId;

    @BeforeEach
    void setUp() {
        guard = new CabinetAdminGuard(userRepository, cabinetRepository);
        userConnecte = mock(UserDetails.class);
        when(userConnecte.getUsername()).thenReturn("admin@test.com");
        cabinetId = UUID.randomUUID();
    }

    @Test
    void verifier_utilisateurNull_lanceAccesInterdit() {
        assertThrows(AccesInterditException.class, () -> guard.verifier(null, cabinetId));
    }

    @Test
    void verifier_compteIntrouvable_lanceAccesInterdit() {
        when(userRepository.findByEmailAndDeletedAtIsNull("admin@test.com")).thenReturn(null);

        assertThrows(AccesInterditException.class, () -> guard.verifier(userConnecte, cabinetId));
    }

    @Test
    void verifier_cabinetIntrouvable_lanceAccesInterdit() {
        when(userRepository.findByEmailAndDeletedAtIsNull("admin@test.com")).thenReturn(mock(User.class));
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.empty());

        assertThrows(AccesInterditException.class, () -> guard.verifier(userConnecte, cabinetId));
    }

    @Test
    void verifier_superAdmin_accedeAuCabinet() {
        User user = mock(User.class);
        when(user.getRole()).thenReturn(Role.SUPER_ADMIN);
        when(userRepository.findByEmailAndDeletedAtIsNull("admin@test.com")).thenReturn(user);
        Cabinet cabinet = mock(Cabinet.class);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));

        assertEquals(cabinet, guard.verifier(userConnecte, cabinetId));
    }

    @Test
    void verifier_adminProprietaire_accedeAuCabinet() {
        UUID userId = UUID.randomUUID();
        User user = mock(User.class);
        when(user.getRole()).thenReturn(Role.ADMIN);
        when(user.getId()).thenReturn(userId);
        when(userRepository.findByEmailAndDeletedAtIsNull("admin@test.com")).thenReturn(user);
        Cabinet cabinet = mock(Cabinet.class);
        User admin = mock(User.class);
        when(admin.getId()).thenReturn(userId);
        when(cabinet.getAdmin()).thenReturn(admin);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));

        assertEquals(cabinet, guard.verifier(userConnecte, cabinetId));
    }

    @Test
    void verifier_adminNonProprietaire_lanceAccesInterdit() {
        User user = mock(User.class);
        when(user.getRole()).thenReturn(Role.ADMIN);
        when(user.getId()).thenReturn(UUID.randomUUID());
        when(userRepository.findByEmailAndDeletedAtIsNull("admin@test.com")).thenReturn(user);
        Cabinet cabinet = mock(Cabinet.class);
        User admin = mock(User.class);
        when(admin.getId()).thenReturn(UUID.randomUUID());
        when(cabinet.getAdmin()).thenReturn(admin);
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));

        assertThrows(AccesInterditException.class, () -> guard.verifier(userConnecte, cabinetId));
    }
}
