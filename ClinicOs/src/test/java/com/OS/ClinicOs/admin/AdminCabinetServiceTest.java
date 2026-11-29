package com.OS.ClinicOs.admin;

import com.OS.ClinicOs.abonnement.repository.AbonnementRepository;
import com.OS.ClinicOs.abonnement.repository.PaiementRepository;
import com.OS.ClinicOs.abonnement.repository.PlanAbonnementRepository;
import com.OS.ClinicOs.admin.dto.AdminCabinetDetailResponse;
import com.OS.ClinicOs.admin.dto.AdminCabinetResponse;
import com.OS.ClinicOs.admin.services.AdminCabinetService;
import com.OS.ClinicOs.admin.services.SuperAdminGuard;
import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.cabinet.entity.Enum.Status;
import com.OS.ClinicOs.cabinet.repository.CabinetRepository;
import com.OS.ClinicOs.medecin.repository.MedecinRepository;
import com.OS.ClinicOs.renezvous.repository.RendezvousRepository;
import com.OS.ClinicOs.secretaire.repository.SecretaireRepository;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class AdminCabinetServiceTest {

    @Mock private CabinetRepository cabinetRepository;
    @Mock private MedecinRepository medecinRepository;
    @Mock private SecretaireRepository secretaireRepository;
    @Mock private RendezvousRepository rendezvousRepository;
    @Mock private AbonnementRepository abonnementRepository;
    @Mock private PaiementRepository paiementRepository;
    @Mock private PlanAbonnementRepository planAbonnementRepository;
    @Mock private SuperAdminGuard superAdminGuard;

    private AdminCabinetService service;
    private UserDetails userConnecte;
    private UUID cabinetId;

    @BeforeEach
    void setUp() {
        service = new AdminCabinetService(
                cabinetRepository,
                medecinRepository,
                secretaireRepository,
                rendezvousRepository,
                abonnementRepository,
                paiementRepository,
                planAbonnementRepository,
                superAdminGuard
        );
        userConnecte = mock(UserDetails.class);
        cabinetId = UUID.randomUUID();
    }

    private Cabinet stubCabinet() {
        Cabinet cabinet = mock(Cabinet.class);
        when(cabinet.getId()).thenReturn(cabinetId);
        when(cabinet.getNom()).thenReturn("Cabinet Test");
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.of(cabinet));
        when(abonnementRepository.findByCabinet_Id(cabinetId)).thenReturn(Optional.empty());
        when(medecinRepository.countByCabinet_Id(cabinetId)).thenReturn(2L);
        when(secretaireRepository.countByCabinet_Id(cabinetId)).thenReturn(1L);
        return cabinet;
    }

    @Test
    void getTousLesCabinets_retourneLesCabinets() {
        Cabinet cabinet = stubCabinet();
        when(cabinetRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(cabinet));

        List<AdminCabinetResponse> result = service.getTousLesCabinets(userConnecte);

        assertEquals(1, result.size());
        assertEquals("Cabinet Test", result.get(0).nom());
        verify(superAdminGuard).verifier(userConnecte);
    }

    @Test
    void searchCabinets_normaliseLesFiltres() {
        when(cabinetRepository.searchForAdmin(isNull(), isNull(), isNull(), isNull()))
                .thenReturn(List.of());

        assertTrue(service.searchCabinets(null, "  ", "", " ", userConnecte).isEmpty());
        verify(cabinetRepository).searchForAdmin(null, null, null, null);
    }

    @Test
    void getCabinetDetail_retourneLaFiche() {
        Cabinet cabinet = stubCabinet();
        when(medecinRepository.findByCabinet_Id(cabinetId)).thenReturn(List.of());
        when(secretaireRepository.findByCabinet_Id(cabinetId)).thenReturn(List.of());
        when(paiementRepository.findAllByCabinet_IdOrderByDatePaiementDesc(cabinetId)).thenReturn(List.of());

        AdminCabinetDetailResponse result = service.getCabinetDetail(cabinetId, userConnecte);

        assertNotNull(result);
        assertNotNull(result.cabinet());
        assertEquals(cabinetId, result.cabinet().id());
    }

    @Test
    void getCabinetDetail_cabinetInexistant_lanceException() {
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> service.getCabinetDetail(cabinetId, userConnecte));
    }

    @Test
    void activerCabinet_changeLeStatusEtSauvegarde() {
        Cabinet cabinet = stubCabinet();

        AdminCabinetResponse result = service.activerCabinet(cabinetId, userConnecte);

        assertNotNull(result);
        verify(cabinet).setStatus(Status.ACTIF);
        verify(cabinetRepository).save(cabinet);
    }

    @Test
    void suspendreCabinet_changeLeStatusEtSauvegarde() {
        Cabinet cabinet = stubCabinet();

        assertNotNull(service.suspendreCabinet(cabinetId, userConnecte));
        verify(cabinet).setStatus(Status.INACTIF);
        verify(cabinetRepository).save(cabinet);
    }

    @Test
    void changerStatut_cabinetInexistant_lanceException() {
        when(cabinetRepository.findById(cabinetId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> service.activerCabinet(cabinetId, userConnecte));
        verify(cabinetRepository, org.mockito.Mockito.never()).save(any());
    }
}
