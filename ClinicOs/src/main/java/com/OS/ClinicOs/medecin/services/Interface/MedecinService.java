package com.OS.ClinicOs.medecin.services.Interface;

import com.OS.ClinicOs.medecin.dto.MedecinAccountRequest;
import com.OS.ClinicOs.medecin.dto.MedecinAccountResponse;
import com.OS.ClinicOs.medecin.dto.MedecinImportResult;
import com.OS.ClinicOs.medecin.dto.MedecinRequest;
import com.OS.ClinicOs.medecin.dto.MedecinResponse;
import com.OS.ClinicOs.medecin.dto.MedecinSelfUpdateRequest;
import com.OS.ClinicOs.medecin.dto.UpdateMedecinRequest;
import com.OS.ClinicOs.medecin.entity.Medecin;
import com.OS.ClinicOs.shared.dto.PageResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

public interface MedecinService {

     public MedecinResponse CreateMedecin(MedecinRequest datamdecin );
     public MedecinResponse GetMedecinById(UUID id ) ;
     public MedecinResponse GetMonProfil(Medecin medecin ) ;
     public MedecinResponse updatePhoto(Medecin medecin , String photoUrl ) ;
     public MedecinResponse UpdateMonProfil(Medecin medecin , MedecinSelfUpdateRequest data ) ;
     public ResponseEntity<String> UpdateMedecinData(UpdateMedecinRequest data ) ;
     public ResponseEntity<String> deleteMedecin(UUID id );
     public ResponseEntity<String> restoreMedecin(UUID id );
     public List<MedecinResponse> getALlMedecinByCabinet(UUID cabinet_id);
     public PageResponse<MedecinResponse> getALlMedecinByCabinet(UUID cabinet_id, int page, int size);
     public MedecinAccountResponse CreateMedecinAccount(MedecinAccountRequest data ) ;
     public MedecinImportResult importMedecins(MultipartFile file , UUID cabinetId ) ;
     public byte[] exportMedecinsCsv(UUID cabinetId ) ;
     public byte[] exportMedecinsExcel(UUID cabinetId ) ;
}
