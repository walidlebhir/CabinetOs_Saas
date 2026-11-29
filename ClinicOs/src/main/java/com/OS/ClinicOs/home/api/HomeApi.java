package com.OS.ClinicOs.home.api;

import com.OS.ClinicOs.home.dto.CabinetDetailResponse;
import com.OS.ClinicOs.home.dto.CabinetHomeResponse;
import com.OS.ClinicOs.home.dto.MedecinProfilDetailResponse;
import com.OS.ClinicOs.home.services.HomeService;
import com.OS.ClinicOs.shared.dto.PageResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping(value = {"/home", "/api/home"})
public class HomeApi {

    private final HomeService homeService ;

    public HomeApi(HomeService homeService){
        this.homeService = homeService ;
    }

    @GetMapping("/cabinets")
    public ResponseEntity<List<CabinetHomeResponse>> getAllCabinets(){
        return ResponseEntity.ok(this.homeService.getAllCabinets()) ;
    }

    @GetMapping("/cabinets/page")
    public ResponseEntity<PageResponse<CabinetHomeResponse>> getCabinetsPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(required = false) String ville,
            @RequestParam(required = false) String specialite,
            @RequestParam(required = false) String recherche
    ) {
        return ResponseEntity.ok(this.homeService.getCabinetsPage(
                page, size, ville, specialite, recherche));
    }

    @GetMapping("/cabinets/specialites")
    public ResponseEntity<List<String>> getSpecialites() {
        return ResponseEntity.ok(this.homeService.getSpecialites());
    }

    @GetMapping("/cabinets/{cabinetId}")
    public ResponseEntity<CabinetDetailResponse> getCabinetWithMedecins(@PathVariable UUID cabinetId){
        return ResponseEntity.ok(this.homeService.getCabinetWithMedecins(cabinetId)) ;
    }

    @GetMapping("/medecins/{medecinId}")
    public ResponseEntity<MedecinProfilDetailResponse> getMedecinProfil(@PathVariable UUID medecinId){
        return ResponseEntity.ok(this.homeService.getMedecinProfil(medecinId)) ;
    }
}
