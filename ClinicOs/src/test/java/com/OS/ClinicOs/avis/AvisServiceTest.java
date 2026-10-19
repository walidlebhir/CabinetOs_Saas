package com.OS.ClinicOs.avis;

import com.OS.ClinicOs.avis.Dto.AvisRequest;
import com.OS.ClinicOs.avis.Dto.AvisResponse;
import com.OS.ClinicOs.avis.Entity.Avis;
import com.OS.ClinicOs.avis.Repository.AvisRepository;
import com.OS.ClinicOs.avis.services.AvisService;
import com.OS.ClinicOs.patient.Entity.Patient;
import com.OS.ClinicOs.patient.Repository.PatientRepository;
import com.OS.ClinicOs.renezvous.Entity.Rendezvous;
import com.OS.ClinicOs.renezvous.Repository.RendezvousRepository;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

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
class AvisServiceTest {

    @Mock private AvisRepository avisRepository;
    @Mock private PatientRepository patientRepository;
    @Mock private RendezvousRepository rendezvousRepository;

    private AvisService service;

    @BeforeEach
    void setUp() {
        service = new AvisService(avisRepository, patientRepository, rendezvousRepository);
    }

    @Test
    void createNewAvis_sauvegardeEtRetourneLeMessage() {
        UUID patientId = UUID.randomUUID();
        UUID rendezvousId = UUID.randomUUID();
        AvisRequest request = new AvisRequest(patientId, rendezvousId, "Tres bon service");
        when(patientRepository.findById(patientId)).thenReturn(Optional.of(mock(Patient.class)));
        when(rendezvousRepository.findById(rendezvousId)).thenReturn(Optional.of(mock(Rendezvous.class)));
        when(avisRepository.save(any(Avis.class))).thenAnswer(invocation -> invocation.getArgument(0));

        AvisResponse result = service.CreateNewAvis(request);

        assertEquals("avis create withs succes ", result.message());
        verify(avisRepository).save(any(Avis.class));
    }

    @Test
    void createNewAvis_patientInexistant_lanceException() {
        UUID patientId = UUID.randomUUID();
        UUID rendezvousId = UUID.randomUUID();
        when(patientRepository.findById(patientId)).thenReturn(Optional.empty());

        assertThrows(UsernameNotFoundException.class,
                () -> service.CreateNewAvis(new AvisRequest(patientId, rendezvousId, "commentaire")));
    }

    @Test
    void createNewAvis_rendezvousInexistant_lanceException() {
        UUID patientId = UUID.randomUUID();
        UUID rendezvousId = UUID.randomUUID();
        when(patientRepository.findById(patientId)).thenReturn(Optional.of(mock(Patient.class)));
        when(rendezvousRepository.findById(rendezvousId)).thenReturn(Optional.empty());

        assertThrows(RessourceNotFoundException.class,
                () -> service.CreateNewAvis(new AvisRequest(patientId, rendezvousId, "commentaire")));
    }

    @Test
    void getAllavisByRendezVous_retourneLaListe() {
        UUID rendezvousId = UUID.randomUUID();
        List<Avis> avis = List.of(mock(Avis.class));
        when(avisRepository.findAllByRendezvous_Id(rendezvousId)).thenReturn(avis);

        assertEquals(avis, service.getAllavisByRendezVous(rendezvousId));
    }

    @Test
    void deleteAvis_supprimeEtRetourneLeMessage() {
        UUID avisId = UUID.randomUUID();

        AvisResponse result = service.deleteAvis(avisId);

        assertEquals("this avis is delete ", result.message());
        assertEquals(avisId, result.id_avis());
        verify(avisRepository).deleteById(avisId);
    }
}
