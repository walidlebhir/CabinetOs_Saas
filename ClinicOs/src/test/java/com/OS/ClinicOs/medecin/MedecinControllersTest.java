package com.OS.ClinicOs.medecin;

import com.OS.ClinicOs.Security.CurrentMedecinProvider;
import com.OS.ClinicOs.medecin.APi.MedecinController;
import com.OS.ClinicOs.medecin.APi.Medecin_AdminController;
import com.OS.ClinicOs.medecin.Dto.MedecinAccountRequest;
import com.OS.ClinicOs.medecin.Dto.MedecinAccountResponse;
import com.OS.ClinicOs.medecin.Dto.MedecinImportResult;
import com.OS.ClinicOs.medecin.Dto.MedecinRequest;
import com.OS.ClinicOs.medecin.Dto.MedecinResponse;
import com.OS.ClinicOs.medecin.Dto.MedecinSelfUpdateRequest;
import com.OS.ClinicOs.medecin.Dto.UpdateMedecinRequest;
import com.OS.ClinicOs.medecin.Entity.Medecin;
import com.OS.ClinicOs.medecin.Services.Interface.MedecinService;
import com.OS.ClinicOs.shared.exception.exception_per.PersonnelleException;
import com.OS.ClinicOs.shared.storage.FileStorageService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class MedecinControllersTest {

    @Mock private CurrentMedecinProvider currentMedecinProvider;
    @Mock private MedecinService medecinService;
    @Mock private FileStorageService fileStorageService;

    private MedecinController controller;
    private Medecin_AdminController adminController;
    private Medecin medecin;

    @BeforeEach
    void setUp() {
        controller = new MedecinController(currentMedecinProvider, medecinService, fileStorageService);
        adminController = new Medecin_AdminController(medecinService);
        medecin = mock(Medecin.class);
        when(currentMedecinProvider.getCurrentMedecin()).thenReturn(medecin);
    }

    @Test
    void getMonProfil_delegueAuService() {
        MedecinResponse response = mock(MedecinResponse.class);
        when(medecinService.GetMonProfil(medecin)).thenReturn(response);

        assertSame(response, controller.GetMonProfil());
        verify(medecinService).GetMonProfil(medecin);
    }

    @Test
    void updateMonProfil_delegueAuService() {
        MedecinSelfUpdateRequest request = new MedecinSelfUpdateRequest("Cardio", null, null, null);
        MedecinResponse response = mock(MedecinResponse.class);
        when(medecinService.UpdateMonProfil(medecin, request)).thenReturn(response);

        assertSame(response, controller.UpdateMonProfil(request));
        verify(medecinService).UpdateMonProfil(medecin, request);
    }

    @Test
    void uploadPhoto_stockeLeFichierPuisDelegue() throws Exception {
        MultipartFile file = new MockMultipartFile("file", "photo.png", "image/png", "data".getBytes());
        when(fileStorageService.storeProfilePhoto(file)).thenReturn("photo.png");
        when(fileStorageService.getUrlFor("photo.png")).thenReturn("/uploads/photo.png");
        MedecinResponse response = mock(MedecinResponse.class);
        when(medecinService.updatePhoto(medecin, "/uploads/photo.png")).thenReturn(response);

        assertSame(response, controller.UploadPhoto(file));
        verify(medecinService).updatePhoto(medecin, "/uploads/photo.png");
    }

    @Test
    void deletePhoto_retourneUnMessageEtLeProfil() {
        MedecinResponse response = mock(MedecinResponse.class);
        when(medecinService.updatePhoto(medecin, null)).thenReturn(response);

        ResponseEntity<?> result = controller.DeletePhoto();

        assertEquals(HttpStatus.OK, result.getStatusCode());
        Map<?, ?> body = (Map<?, ?>) result.getBody();
        assertEquals("Photo de profil supprimee", body.get("message"));
        assertSame(response, body.get("profile"));
    }

    @Test
    void adminCreateMedecin_delegueAuService() {
        MedecinRequest request = mock(MedecinRequest.class);
        MedecinResponse response = mock(MedecinResponse.class);
        when(medecinService.CreateMedecin(request)).thenReturn(response);

        assertSame(response, adminController.CreateMedecin(request));
        verify(medecinService).CreateMedecin(request);
    }

    @Test
    void adminGetMedecinById_delegueAuService() {
        UUID medecinId = UUID.randomUUID();
        MedecinResponse response = mock(MedecinResponse.class);
        when(medecinService.GetMedecinById(medecinId)).thenReturn(response);

        assertSame(response, adminController.GetMedecinById(medecinId));
        verify(medecinService).GetMedecinById(medecinId);
    }

    @Test
    void adminUpdateMedecin_delegueAuService() {
        UpdateMedecinRequest request = mock(UpdateMedecinRequest.class);
        ResponseEntity<String> response = ResponseEntity.ok("ok");
        when(medecinService.UpdateMedecinData(request)).thenReturn(response);

        assertSame(response, adminController.UpdateMedecin(request));
        verify(medecinService).UpdateMedecinData(request);
    }

    @Test
    void adminDeleteMedecin_delegueAuService() {
        UUID medecinId = UUID.randomUUID();
        ResponseEntity<String> response = ResponseEntity.ok("ok");
        when(medecinService.deleteMedecin(medecinId)).thenReturn(response);

        assertSame(response, adminController.DeleteMedecin(medecinId));
        verify(medecinService).deleteMedecin(medecinId);
    }

    @Test
    void adminRestoreMedecin_delegueAuService() {
        UUID medecinId = UUID.randomUUID();
        ResponseEntity<String> response = ResponseEntity.ok("ok");
        when(medecinService.restoreMedecin(medecinId)).thenReturn(response);

        assertSame(response, adminController.RestoreMedecin(medecinId));
        verify(medecinService).restoreMedecin(medecinId);
    }

    @Test
    void adminGetAllMedecinByCabinet_delegueAuService() {
        UUID cabinetId = UUID.randomUUID();
        List<MedecinResponse> response = List.of(mock(MedecinResponse.class));
        when(medecinService.getALlMedecinByCabinet(cabinetId)).thenReturn(response);

        assertSame(response, adminController.GetAllMedecinByCabinet(cabinetId));
        verify(medecinService).getALlMedecinByCabinet(cabinetId);
    }

    @Test
    void adminCreateMedecinAccount_delegueAuService() {
        MedecinAccountRequest request = mock(MedecinAccountRequest.class);
        MedecinAccountResponse response = mock(MedecinAccountResponse.class);
        when(medecinService.CreateMedecinAccount(request)).thenReturn(response);

        assertSame(response, adminController.CreateMedecinAccount(request));
        verify(medecinService).CreateMedecinAccount(request);
    }

    @Test
    void adminImportMedecins_delegueAuService() {
        MultipartFile file = new MockMultipartFile("file", "medecins.csv", "text/csv", "data".getBytes());
        UUID cabinetId = UUID.randomUUID();
        MedecinImportResult response = mock(MedecinImportResult.class);
        when(medecinService.importMedecins(file, cabinetId)).thenReturn(response);

        assertSame(response, adminController.ImportMedecins(file, cabinetId));
        verify(medecinService).importMedecins(file, cabinetId);
    }

    @Test
    void adminExportMedecinsCsv_retourneLeFichier() {
        UUID cabinetId = UUID.randomUUID();
        byte[] bytes = {1, 2, 3};
        when(medecinService.exportMedecinsCsv(cabinetId)).thenReturn(bytes);

        ResponseEntity<byte[]> result = adminController.ExportMedecins("csv", cabinetId);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertSame(bytes, result.getBody());
        assertTrue(result.getHeaders().getContentDisposition().getFilename().contains("medecins.csv"));
    }

    @Test
    void adminExportMedecinsExcel_retourneLeFichier() {
        UUID cabinetId = UUID.randomUUID();
        byte[] bytes = {1, 2, 3};
        when(medecinService.exportMedecinsExcel(cabinetId)).thenReturn(bytes);

        ResponseEntity<byte[]> result = adminController.ExportMedecins("xlsx", cabinetId);

        assertSame(bytes, result.getBody());
        assertTrue(result.getHeaders().getContentDisposition().getFilename().contains("medecins.xlsx"));
    }

    @Test
    void adminExportMedecins_formatInvalide_lanceException() {
        UUID cabinetId = UUID.randomUUID();

        assertThrows(PersonnelleException.class,
                () -> adminController.ExportMedecins("pdf", cabinetId));
    }

    @Test
    void adminExportMedecinsXls_retourneLeFichier() {
        UUID cabinetId = UUID.randomUUID();
        byte[] bytes = {4, 5, 6};
        when(medecinService.exportMedecinsExcel(cabinetId)).thenReturn(bytes);

        ResponseEntity<byte[]> result = adminController.ExportMedecins("xls", cabinetId);

        assertSame(bytes, result.getBody());
        assertTrue(result.getHeaders().getContentDisposition().getFilename().contains("medecins.xls"));
    }

    @Test
    void adminExportMedecinsExcelAlias_retourneLeFichier() {
        UUID cabinetId = UUID.randomUUID();
        byte[] bytes = {7, 8, 9};
        when(medecinService.exportMedecinsExcel(cabinetId)).thenReturn(bytes);

        assertSame(bytes, adminController.ExportMedecins("excel", cabinetId).getBody());
    }

    @Test
    void adminCreateMedecin_utiliseLeService() {
        MedecinRequest request = new MedecinRequest("Dupont", "Jean", "Cardio", "ORD-1",
                "0600", "bio", 5, UUID.randomUUID());
        when(medecinService.CreateMedecin(request)).thenReturn(mock(MedecinResponse.class));

        adminController.CreateMedecin(request);

        verify(medecinService).CreateMedecin(any(MedecinRequest.class));
    }
}
