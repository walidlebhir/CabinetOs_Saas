package com.OS.ClinicOs.patient.Api;

import org.springframework.security.access.prepost.PreAuthorize;
import com.OS.ClinicOs.patient.dto.PatientInfoRequest;
import com.OS.ClinicOs.patient.dto.PatientResponse;
import com.OS.ClinicOs.patient.Services.PatientService;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping({"/api/patient", "/patient"})
@PreAuthorize("hasRole('PATIENT')")
public class PatientApi {

    private final PatientService patientservice ;

    public PatientApi(
            PatientService patientservice
    ){
        this.patientservice = patientservice ;
    }

    @PostMapping("/info/add")
    public ResponseEntity<String> AjouterInfo(
            @Valid @RequestBody PatientInfoRequest patientinfo ,
            @AuthenticationPrincipal UserDetails user_conect
    ){
        return this.patientservice.AjouterInfoPatient(patientinfo , user_conect) ;
    }

    @PutMapping("/info/update")
    public ResponseEntity<String> UpdateInfo(
            @Valid @RequestBody PatientInfoRequest patientinfo ,
            @AuthenticationPrincipal UserDetails user_conect
    ){
        return this.patientservice.UpdateInfoPatient(patientinfo , user_conect) ;
    }

    @GetMapping("/info")
    public PatientResponse GetInfo(
            @AuthenticationPrincipal UserDetails user_conect
    ){
        return this.patientservice.getInfoPatient(user_conect) ;
    }

    @PostMapping(value = "/info/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public PatientResponse UploadPhoto(
            @RequestParam("file") MultipartFile file ,
            @AuthenticationPrincipal UserDetails user_conect
    ) throws java.io.IOException {
        return this.patientservice.uploadPhoto(user_conect , file) ;
    }

    @DeleteMapping("/info/photo")
    public PatientResponse DeletePhoto(
            @AuthenticationPrincipal UserDetails user_conect
    ){
        return this.patientservice.deletePhoto(user_conect) ;
    }
}
