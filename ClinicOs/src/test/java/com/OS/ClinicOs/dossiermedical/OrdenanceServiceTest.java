package com.OS.ClinicOs.dossiermedical;

import com.OS.ClinicOs.dossiermedical.repository.DossiermedicalRepository;
import com.OS.ClinicOs.dossiermedical.repository.OrdonnanceRepository;
import com.OS.ClinicOs.dossiermedical.services.OrdenanceService;
import com.OS.ClinicOs.medecin.repository.MedecinRepository;
import com.OS.ClinicOs.patient.repository.PatientRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertNotNull;

@ExtendWith(MockitoExtension.class)
class OrdenanceServiceTest {

    @Mock private OrdonnanceRepository ordonnanceRepository;
    @Mock private DossiermedicalRepository dossiermedicalRepository;
    @Mock private MedecinRepository medecinRepository;
    @Mock private PatientRepository patientRepository;

    @Test
    void instanciation_avecSesDependances() {
        OrdenanceService service = new OrdenanceService(
                ordonnanceRepository,
                dossiermedicalRepository,
                medecinRepository,
                patientRepository
        );

        assertNotNull(service);
    }
}
