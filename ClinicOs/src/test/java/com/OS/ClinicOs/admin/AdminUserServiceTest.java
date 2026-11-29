package com.OS.ClinicOs.admin;

import com.OS.ClinicOs.admin.dto.AdminUserResponse;
import com.OS.ClinicOs.admin.dto.AdminUsersStatsResponse;
import com.OS.ClinicOs.admin.services.AdminUserService;
import com.OS.ClinicOs.admin.services.SuperAdminGuard;
import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.cabinet.repository.CabinetRepository;
import com.OS.ClinicOs.shared.dto.PageResponse;
import com.OS.ClinicOs.user.entity.User;
import com.OS.ClinicOs.user.entity.Enum.Role;
import com.OS.ClinicOs.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class AdminUserServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private CabinetRepository cabinetRepository;
    @Mock private SuperAdminGuard superAdminGuard;

    private AdminUserService service;
    private UserDetails userConnecte;

    @BeforeEach
    void setUp() {
        service = new AdminUserService(userRepository, cabinetRepository, superAdminGuard);
        userConnecte = mock(UserDetails.class);
    }

    @Test
    void getTousLesUsers_retourneLaPageMappee() {
        User user = mock(User.class);
        when(user.getRole()).thenReturn(Role.ADMIN);
        when(user.getEmail()).thenReturn("admin@test.com");
        Page<User> page = new PageImpl<>(List.of(user));
        when(userRepository.searchForAdmin(any(), any(), any(), any())).thenReturn(page);

        Cabinet cabinet = mock(Cabinet.class);
        User admin = mock(User.class);
        when(admin.getEmail()).thenReturn("admin@test.com");
        when(cabinet.getAdmin()).thenReturn(admin);
        when(cabinet.getNom()).thenReturn("Cabinet A");
        when(cabinetRepository.findAll()).thenReturn(List.of(cabinet));

        PageResponse<AdminUserResponse> result = service.getTousLesUsers(
                Role.ADMIN, true, null, 0, 20, userConnecte);

        assertEquals(1, result.content().size());
        assertEquals("Cabinet A", result.content().get(0).cabinetNom());
        verify(superAdminGuard).verifier(userConnecte);
    }

    @Test
    void getTousLesUsers_borneLaPageEtLaTaille() {
        when(userRepository.searchForAdmin(any(), any(), any(), any())).thenReturn(Page.empty());
        when(cabinetRepository.findAll()).thenReturn(List.of());

        service.getTousLesUsers(null, null, "  ", -5, 500, userConnecte);

        ArgumentCaptor<Pageable> captor = ArgumentCaptor.forClass(Pageable.class);
        verify(userRepository).searchForAdmin(isNull(), isNull(), isNull(), captor.capture());
        assertEquals(0, captor.getValue().getPageNumber());
        assertEquals(AdminUserService.TAILLE_PAGE_MAX, captor.getValue().getPageSize());
    }

    @Test
    void getTousLesUsers_pageVide_retourneContenuVide() {
        when(userRepository.searchForAdmin(any(), any(), any(), any())).thenReturn(Page.empty());
        when(cabinetRepository.findAll()).thenReturn(List.of());

        assertTrue(service.getTousLesUsers(null, null, null, 0, 20, userConnecte).content().isEmpty());
    }

    @Test
    void getUsersStats_agregeLesRolesEtLesEtats() {
        when(userRepository.count()).thenReturn(10L);
        when(userRepository.countByIsActiveTrue()).thenReturn(8L);
        when(userRepository.countByIsActiveFalse()).thenReturn(2L);
        when(userRepository.countByRole(Role.ADMIN)).thenReturn(4L);
        when(userRepository.countByRole(Role.MEDECIN)).thenReturn(0L);
        when(userRepository.countByRole(Role.SUPER_ADMIN)).thenReturn(0L);
        when(userRepository.countByRole(Role.SECRETAIRE)).thenReturn(0L);
        when(userRepository.countByRole(Role.PATIENT)).thenReturn(0L);

        AdminUsersStatsResponse result = service.getUsersStats(userConnecte);

        assertEquals(10L, result.total());
        assertEquals(8L, result.actifs());
        assertEquals(2L, result.inactifs());
        assertEquals(1, result.parRole().size());
        assertEquals(Role.ADMIN, result.parRole().get(0).role());
        assertEquals(4L, result.parRole().get(0).nombre());
    }
}
