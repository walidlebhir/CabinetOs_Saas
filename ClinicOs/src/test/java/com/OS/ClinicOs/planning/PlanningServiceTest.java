package com.OS.ClinicOs.planning;

import com.OS.ClinicOs.medecin.Entity.Medecin;
import com.OS.ClinicOs.medecin.Repository.MedecinRepository;
import com.OS.ClinicOs.planning.Entity.Disponibilite_Medcin;
import com.OS.ClinicOs.planning.Entity.Enum.TypeIndisponibility;
import com.OS.ClinicOs.planning.Entity.Enum.Week_Day;
import com.OS.ClinicOs.planning.Entity.Indisponibilite;
import com.OS.ClinicOs.planning.Repository.DisponibiliteRepository;
import com.OS.ClinicOs.planning.Repository.Indesponibilitrepository;
import com.OS.ClinicOs.planning.dto.DisponibiliteRequest;
import com.OS.ClinicOs.planning.dto.DisponibiliteResponse;
import com.OS.ClinicOs.planning.dto.IndisponibiliteRequest;
import com.OS.ClinicOs.planning.dto.IndisponibiliteResponse;
import com.OS.ClinicOs.planning.dto.PlanningRequest;
import com.OS.ClinicOs.planning.dto.PlanningResponse;
import com.OS.ClinicOs.planning.dto.UpdateDisponibiliteRequest;
import com.OS.ClinicOs.planning.dto.UpdateIndisponibiliteRequest;
import com.OS.ClinicOs.planning.services.disponibiliteservice;
import com.OS.ClinicOs.planning.services.indisponibiliteservice;
import com.OS.ClinicOs.planning.services.planningservice;
import com.OS.ClinicOs.shared.exception.exception_per.PersonnelleException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class PlanningServiceTest {

    @Mock private DisponibiliteRepository disponibiliteRepository;
    @Mock private Indesponibilitrepository indisponibiliteRepository;
    @Mock private MedecinRepository medecinRepository;
    @Mock private disponibiliteservice disponibiliteservice;
    @Mock private indisponibiliteservice indisponibiliteservice;

    private disponibiliteservice dispoService;
    private indisponibiliteservice indispService;
    private planningservice planningService;
    private Medecin medecin;
    private UUID medecinId;

    @BeforeEach
    void setUp() {
        dispoService = new disponibiliteservice(disponibiliteRepository, medecinRepository);
        indispService = new indisponibiliteservice(indisponibiliteRepository, medecinRepository);
        planningService = new planningservice(disponibiliteservice, indisponibiliteservice);
        medecinId = UUID.randomUUID();
        medecin = mock(Medecin.class);
        when(medecin.getId()).thenReturn(medecinId);
        when(medecin.getNom()).thenReturn("Benali");
        when(medecin.getPrenom()).thenReturn("Sara");
    }

    private DisponibiliteRequest dispoRequest(LocalTime debut, LocalTime fin) {
        return new DisponibiliteRequest(Week_Day.LUNDI, debut, fin, 30, null, null, true);
    }

    private IndisponibiliteRequest indispRequest(LocalDateTime debut, LocalDateTime fin) {
        return new IndisponibiliteRequest(debut, fin, "Conge", TypeIndisponibility.CONGE);
    }

    @Test
    void createDisponibilite_creeLaDisponibilite() {
        when(disponibiliteRepository.findByMedecin_IdAndJoursemaine(medecinId, Week_Day.LUNDI))
                .thenReturn(List.of());
        when(disponibiliteRepository.save(any(Disponibilite_Medcin.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        DisponibiliteResponse result = dispoService.createDisponibilite(
                medecin, dispoRequest(LocalTime.of(9, 0), LocalTime.of(17, 0)));

        assertEquals(Week_Day.LUNDI, result.joursemaine());
        assertEquals(LocalTime.of(9, 0), result.heurDebut());
        assertEquals("Benali Sara", result.nomMedecin());
        verify(disponibiliteRepository).save(any(Disponibilite_Medcin.class));
    }

    @Test
    void createDisponibilite_heureFinAvantDebut_lanceException() {
        assertThrows(PersonnelleException.class, () -> dispoService.createDisponibilite(
                medecin, dispoRequest(LocalTime.of(17, 0), LocalTime.of(9, 0))));
    }

    @Test
    void createDisponibilite_pauseIncomplete_lanceException() {
        DisponibiliteRequest request = new DisponibiliteRequest(
                Week_Day.LUNDI, LocalTime.of(9, 0), LocalTime.of(17, 0), 30,
                LocalTime.of(12, 0), null, true);

        assertThrows(PersonnelleException.class,
                () -> dispoService.createDisponibilite(medecin, request));
    }

    @Test
    void createDisponibilite_chevauchement_lanceException() {
        Disponibilite_Medcin existante = mock(Disponibilite_Medcin.class);
        when(existante.getId()).thenReturn(1L);
        when(existante.getHeur_debut()).thenReturn(LocalTime.of(9, 0));
        when(existante.getHeur_fin()).thenReturn(LocalTime.of(10, 0));
        when(disponibiliteRepository.findByMedecin_IdAndJoursemaine(medecinId, Week_Day.LUNDI))
                .thenReturn(List.of(existante));

        assertThrows(PersonnelleException.class, () -> dispoService.createDisponibilite(
                medecin, dispoRequest(LocalTime.of(9, 30), LocalTime.of(10, 30))));
    }

    @Test
    void createDisponibilites_listeVide_retourneVide() {
        assertTrue(dispoService.createDisponibilites(medecin, List.of()).isEmpty());
        assertTrue(dispoService.createDisponibilites(medecin, null).isEmpty());
    }

    @Test
    void updateDisponibilite_modifieLaDisponibilite() {
        Disponibilite_Medcin existante = mock(Disponibilite_Medcin.class);
        when(existante.getId()).thenReturn(1L);
        when(existante.getMedecin()).thenReturn(medecin);
        when(existante.getJoursemaine()).thenReturn(Week_Day.LUNDI);
        when(existante.getHeur_debut()).thenReturn(LocalTime.of(9, 0));
        when(existante.getHeur_fin()).thenReturn(LocalTime.of(17, 0));
        when(disponibiliteRepository.findById(1L)).thenReturn(Optional.of(existante));
        when(disponibiliteRepository.findByMedecin_IdAndJoursemaine(medecinId, Week_Day.MARDI))
                .thenReturn(List.of());

        ResponseEntity<String> result = dispoService.updateDisponibilite(medecin,
                new UpdateDisponibiliteRequest(1L, Week_Day.MARDI,
                        LocalTime.of(8, 0), LocalTime.of(16, 0), 45, null, null, false));

        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(existante).setJoursemaine(Week_Day.MARDI);
        verify(existante).setDure_creneau(45);
        verify(disponibiliteRepository).save(existante);
    }

    @Test
    void updateDisponibilite_pasProprietaire_lanceException() {
        Disponibilite_Medcin existante = mock(Disponibilite_Medcin.class);
        Medecin autre = mock(Medecin.class);
        when(autre.getId()).thenReturn(UUID.randomUUID());
        when(existante.getMedecin()).thenReturn(autre);
        when(disponibiliteRepository.findById(1L)).thenReturn(Optional.of(existante));

        assertThrows(PersonnelleException.class, () -> dispoService.updateDisponibilite(
                medecin, new UpdateDisponibiliteRequest(1L, null, null, null, null, null, null, null)));
    }

    @Test
    void updateDisponibilite_inexistante_lanceException() {
        when(disponibiliteRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class, () -> dispoService.updateDisponibilite(
                medecin, new UpdateDisponibiliteRequest(99L, null, null, null, null, null, null, null)));
    }

    @Test
    void deleteDisponibilite_supprimeLogiquement() {
        Disponibilite_Medcin existante = mock(Disponibilite_Medcin.class);
        when(existante.getMedecin()).thenReturn(medecin);
        when(disponibiliteRepository.findById(1L)).thenReturn(Optional.of(existante));

        ResponseEntity<String> result = dispoService.deleteDisponibilite(medecin, 1L);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(existante).setDeletedAt(any());
        verify(disponibiliteRepository).save(existante);
    }

    @Test
    void getDisponibilitesByMedecin_medecinInexistant_lanceException() {
        when(medecinRepository.findById(medecinId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> dispoService.getDisponibilitesByMedecin(medecinId));
    }

    @Test
    void getDisponibiliteById_inexistante_lanceException() {
        when(disponibiliteRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> dispoService.getDisponibiliteById(99L));
    }

    @Test
    void createIndisponibilite_creeLIndisponibilite() {
        LocalDateTime debut = LocalDateTime.now().plusDays(7).withHour(9).withMinute(0);
        LocalDateTime fin = debut.plusDays(1);
        when(indisponibiliteRepository.findByMedecin_Id(medecinId)).thenReturn(List.of());
        when(indisponibiliteRepository.save(any(Indisponibilite.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        IndisponibiliteResponse result = indispService.createIndisponibilite(
                medecin, indispRequest(debut, fin));

        assertEquals(TypeIndisponibility.CONGE, result.type());
        assertEquals(debut, result.dateDebut());
        verify(indisponibiliteRepository).save(any(Indisponibilite.class));
    }

    @Test
    void createIndisponibilite_dateFinAvantDebut_lanceException() {
        LocalDateTime debut = LocalDateTime.now().plusDays(7);

        assertThrows(PersonnelleException.class, () -> indispService.createIndisponibilite(
                medecin, indispRequest(debut, debut.minusDays(1))));
    }

    @Test
    void createIndisponibilite_datePassee_lanceException() {
        LocalDateTime debut = LocalDateTime.now().minusDays(1);

        assertThrows(PersonnelleException.class, () -> indispService.createIndisponibilite(
                medecin, indispRequest(debut, debut.plusDays(1))));
    }

    @Test
    void createIndisponibilite_chevauchement_lanceException() {
        LocalDateTime debut = LocalDateTime.now().plusDays(7);
        LocalDateTime fin = debut.plusDays(2);
        Indisponibilite existante = mock(Indisponibilite.class);
        when(existante.getId()).thenReturn(1L);
        when(existante.getDate_debut()).thenReturn(debut);
        when(existante.getDate_fin()).thenReturn(fin);
        when(indisponibiliteRepository.findByMedecin_Id(medecinId)).thenReturn(List.of(existante));

        assertThrows(PersonnelleException.class, () -> indispService.createIndisponibilite(
                medecin, indispRequest(debut.plusHours(2), fin.minusHours(2))));
    }

    @Test
    void updateIndisponibilite_modifieLIndisponibilite() {
        LocalDateTime debut = LocalDateTime.now().plusDays(7);
        LocalDateTime fin = debut.plusDays(1);
        Indisponibilite existante = mock(Indisponibilite.class);
        when(existante.getId()).thenReturn(1L);
        when(existante.getMedecin()).thenReturn(medecin);
        when(existante.getDate_debut()).thenReturn(debut);
        when(existante.getDate_fin()).thenReturn(fin);
        when(indisponibiliteRepository.findById(1L)).thenReturn(Optional.of(existante));
        when(indisponibiliteRepository.findByMedecin_Id(medecinId)).thenReturn(List.of(existante));

        ResponseEntity<String> result = indispService.updateIndisponibilite(medecin,
                new UpdateIndisponibiliteRequest(1L, debut.plusHours(1), fin.plusHours(1),
                        "Formation", TypeIndisponibility.FORMATION));

        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(existante).setMotif("Formation");
        verify(indisponibiliteRepository).save(existante);
    }

    @Test
    void deleteIndisponibilite_supprimeLogiquement() {
        Indisponibilite existante = mock(Indisponibilite.class);
        when(existante.getMedecin()).thenReturn(medecin);
        when(indisponibiliteRepository.findById(1L)).thenReturn(Optional.of(existante));

        ResponseEntity<String> result = indispService.deleteIndisponibilite(medecin, 1L);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(existante).setDeletedAt(any());
        verify(indisponibiliteRepository).save(existante);
    }

    @Test
    void createIndisponibilites_listeVide_retourneVide() {
        assertTrue(indispService.createIndisponibilites(medecin, List.of()).isEmpty());
    }

    @Test
    void createPlanning_aucuneDonnee_lanceException() {
        assertThrows(PersonnelleException.class,
                () -> planningService.createPlanning(medecin, new PlanningRequest(List.of(), List.of())));
    }

    @Test
    void createPlanning_delegueAuxServices() {
        DisponibiliteRequest dispo = dispoRequest(LocalTime.of(9, 0), LocalTime.of(17, 0));
        LocalDateTime debut = LocalDateTime.now().plusDays(7);
        IndisponibiliteRequest indisp = indispRequest(debut, debut.plusDays(1));
        DisponibiliteResponse dispoResponse = mock(DisponibiliteResponse.class);
        IndisponibiliteResponse indispResponse = mock(IndisponibiliteResponse.class);
        when(disponibiliteservice.createDisponibilites(medecin, List.of(dispo)))
                .thenReturn(List.of(dispoResponse));
        when(indisponibiliteservice.createIndisponibilites(medecin, List.of(indisp)))
                .thenReturn(List.of(indispResponse));

        PlanningResponse result = planningService.createPlanning(
                medecin, new PlanningRequest(List.of(dispo), List.of(indisp)));

        assertEquals(1, result.disponibilites().size());
        assertEquals(1, result.indisponibilites().size());
        verify(disponibiliteservice).createDisponibilites(medecin, List.of(dispo));
        verify(indisponibiliteservice).createIndisponibilites(medecin, List.of(indisp));
    }
}
