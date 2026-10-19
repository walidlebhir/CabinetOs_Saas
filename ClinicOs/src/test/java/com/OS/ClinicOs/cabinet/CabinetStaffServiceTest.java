package com.OS.ClinicOs.cabinet;

import com.OS.ClinicOs.cabinet.Dto.CabinetInfoResponse;
import com.OS.ClinicOs.cabinet.Dto.CabinetStaffStatsResponse;
import com.OS.ClinicOs.cabinet.Dto.CabinetStaffUserResponse;
import com.OS.ClinicOs.cabinet.Entity.Cabinet;
import com.OS.ClinicOs.cabinet.Entity.Enum.Status;
import com.OS.ClinicOs.cabinet.Services.CabinetAdminGuard;
import com.OS.ClinicOs.cabinet.Services.CabinetStaffService;
import com.OS.ClinicOs.medecin.Entity.Medecin;
import com.OS.ClinicOs.medecin.Repository.MedecinRepository;
import com.OS.ClinicOs.secretaire.Entity.Secretaire;
import com.OS.ClinicOs.secretaire.Repository.SecretaireRepository;
import com.OS.ClinicOs.user.Entity.User;
import com.OS.ClinicOs.user.Entity.Enum.Role;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class CabinetStaffServiceTest {

    @Mock private CabinetAdminGuard cabinetAdminGuard;
    @Mock private MedecinRepository medecinRepository;
    @Mock private SecretaireRepository secretaireRepository;

    private CabinetStaffService service;
    private UserDetails userConnecte;
    private UUID cabinetId;

    @BeforeEach
    void setUp() {
        service = new CabinetStaffService(cabinetAdminGuard, medecinRepository, secretaireRepository);
        userConnecte = mock(UserDetails.class);
        cabinetId = UUID.randomUUID();
    }

    private Cabinet cabinet() {
        Cabinet cabinet = mock(Cabinet.class);
        when(cabinet.getId()).thenReturn(cabinetId);
        when(cabinet.getNom()).thenReturn("Cabinet Test");
        when(cabinet.getStatus()).thenReturn(Status.ACTIF);
        when(cabinet.getEmailEnabled()).thenReturn(true);
        when(cabinetAdminGuard.verifier(userConnecte, cabinetId)).thenReturn(cabinet);
        when(medecinRepository.countByCabinet_Id(cabinetId)).thenReturn(3L);
        when(secretaireRepository.countByCabinet_Id(cabinetId)).thenReturn(2L);
        return cabinet;
    }

    @Test
    void getInfosCabinet_retourneLesInformations() {
        cabinet();

        CabinetInfoResponse result = service.getInfosCabinet(cabinetId, userConnecte);

        assertEquals("Cabinet Test", result.nom());
        assertEquals("ACTIF", result.status());
        assertTrue(result.emailActive());
        assertEquals(3L, result.nombreMedecins());
        assertEquals(2L, result.nombreSecretaires());
    }

    @Test
    void getPersonnel_retourneAdminMedecinsEtSecretaires() {
        Cabinet cabinet = cabinet();
        User admin = mock(User.class);
        when(admin.getId()).thenReturn(UUID.randomUUID());
        when(admin.getRole()).thenReturn(Role.ADMIN);
        when(admin.getIsActive()).thenReturn(true);
        when(admin.getCreatedAt()).thenReturn(LocalDateTime.now());
        when(cabinet.getAdmin()).thenReturn(admin);

        Medecin medecin = mock(Medecin.class);
        User medecinUser = mock(User.class);
        when(medecinUser.getId()).thenReturn(UUID.randomUUID());
        when(medecinUser.getRole()).thenReturn(Role.MEDECIN);
        when(medecinUser.getIsActive()).thenReturn(true);
        when(medecinUser.getCreatedAt()).thenReturn(LocalDateTime.now().minusDays(1));
        when(medecin.getUser()).thenReturn(medecinUser);
        when(medecinRepository.findStaffByCabinet(cabinetId)).thenReturn(List.of(medecin));

        Secretaire secretaire = mock(Secretaire.class);
        User secretaireUser = mock(User.class);
        when(secretaireUser.getId()).thenReturn(UUID.randomUUID());
        when(secretaireUser.getRole()).thenReturn(Role.SECRETAIRE);
        when(secretaireUser.getIsActive()).thenReturn(false);
        when(secretaireUser.getCreatedAt()).thenReturn(LocalDateTime.now().minusDays(2));
        when(secretaire.getUser()).thenReturn(secretaireUser);
        when(secretaireRepository.findStaffByCabinet(cabinetId)).thenReturn(List.of(secretaire));

        List<CabinetStaffUserResponse> result = service.getPersonnel(cabinetId, userConnecte);

        assertEquals(3, result.size());
    }

    @Test
    void getPersonnel_ignoreLesProfilsSansCompte() {
        cabinet();
        Medecin medecin = mock(Medecin.class);
        when(medecin.getUser()).thenReturn(null);
        when(medecinRepository.findStaffByCabinet(cabinetId)).thenReturn(List.of(medecin));
        when(secretaireRepository.findStaffByCabinet(cabinetId)).thenReturn(List.of());

        assertTrue(service.getPersonnel(cabinetId, userConnecte).isEmpty());
    }

    @Test
    void getStatsPersonnel_deriveLesCompteursDeLaListe() {
        Cabinet cabinet = cabinet();
        User admin = mock(User.class);
        when(admin.getId()).thenReturn(UUID.randomUUID());
        when(admin.getRole()).thenReturn(Role.ADMIN);
        when(admin.getIsActive()).thenReturn(true);
        when(cabinet.getAdmin()).thenReturn(admin);
        when(medecinRepository.findStaffByCabinet(cabinetId)).thenReturn(List.of());
        when(secretaireRepository.findStaffByCabinet(cabinetId)).thenReturn(List.of());

        CabinetStaffStatsResponse result = service.getStatsPersonnel(cabinetId, userConnecte);

        assertEquals(1L, result.total());
        assertEquals(1L, result.admins());
        assertEquals(0L, result.medecins());
        assertEquals(0L, result.secretaires());
        assertEquals(1L, result.comptesActifs());
    }
}
