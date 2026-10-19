package com.OS.ClinicOs.patient;

import com.OS.ClinicOs.patient.Api.PatientApi;
import com.OS.ClinicOs.patient.Dto.PatientAccountRequest;
import com.OS.ClinicOs.patient.Dto.PatientAccountResponse;
import com.OS.ClinicOs.patient.Dto.PatientInfoRequest;
import com.OS.ClinicOs.patient.Dto.PatientResponse;
import com.OS.ClinicOs.patient.Entity.Enum.SEX;
import com.OS.ClinicOs.patient.Services.PatientService;
import com.OS.ClinicOs.patient.Api.Patient_AdminController;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class PatientControllerTest {

    @Mock private PatientService patientService;

    private PatientApi patientApi;
    private Patient_AdminController adminController;
    private UserDetails userDetails;

    @BeforeEach
    void setUp() {
        patientApi = new PatientApi(patientService);
        adminController = new Patient_AdminController(patientService);
        userDetails = mock(UserDetails.class);
    }

    private PatientInfoRequest infoRequest() {
        return new PatientInfoRequest(LocalDate.of(1990, 5, 10), SEX.HOME, "A+",
                null, null, "Adresse", "Rabat");
    }

    @Test
    void ajouterInfo_delegueAuService() {
        PatientInfoRequest request = infoRequest();
        ResponseEntity<String> response = ResponseEntity.ok("ok");
        when(patientService.AjouterInfoPatient(request, userDetails)).thenReturn(response);

        assertSame(response, patientApi.AjouterInfo(request, userDetails));
        verify(patientService).AjouterInfoPatient(request, userDetails);
    }

    @Test
    void updateInfo_delegueAuService() {
        PatientInfoRequest request = infoRequest();
        ResponseEntity<String> response = ResponseEntity.ok("ok");
        when(patientService.UpdateInfoPatient(request, userDetails)).thenReturn(response);

        assertSame(response, patientApi.UpdateInfo(request, userDetails));
        verify(patientService).UpdateInfoPatient(request, userDetails);
    }

    @Test
    void getInfo_delegueAuService() {
        PatientResponse response = mock(PatientResponse.class);
        when(patientService.getInfoPatient(userDetails)).thenReturn(response);

        assertSame(response, patientApi.GetInfo(userDetails));
        verify(patientService).getInfoPatient(userDetails);
    }

    @Test
    void uploadPhoto_delegueAuService() throws IOException {
        MultipartFile file = new MockMultipartFile("file", "photo.png", "image/png", "data".getBytes());
        PatientResponse response = mock(PatientResponse.class);
        when(patientService.uploadPhoto(userDetails, file)).thenReturn(response);

        assertSame(response, patientApi.UploadPhoto(file, userDetails));
        verify(patientService).uploadPhoto(userDetails, file);
    }

    @Test
    void deletePhoto_delegueAuService() {
        PatientResponse response = mock(PatientResponse.class);
        when(patientService.deletePhoto(userDetails)).thenReturn(response);

        assertSame(response, patientApi.DeletePhoto(userDetails));
        verify(patientService).deletePhoto(userDetails);
    }

    @Test
    void createPatientAccount_delegueAuService() {
        PatientAccountRequest request = new PatientAccountRequest(
                "Patient", "patient@test.com", null, null, null, null, null, null, null);
        PatientAccountResponse response = mock(PatientAccountResponse.class);
        when(patientService.CreatePatientAccount(request)).thenReturn(response);

        assertSame(response, adminController.CreatePatientAccount(request));
        verify(patientService).CreatePatientAccount(request);
    }
}
