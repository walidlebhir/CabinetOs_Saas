package com.OS.ClinicOs.admin.api;

import com.OS.ClinicOs.admin.dto.AdminCabinetDetailResponse;
import com.OS.ClinicOs.admin.dto.AdminCabinetResponse;
import com.OS.ClinicOs.admin.dto.AdminDashboardResponse;
import com.OS.ClinicOs.admin.services.AdminCabinetService;
import com.OS.ClinicOs.admin.services.AdminDashboardService;
import com.OS.ClinicOs.cabinet.entity.Enum.Status;
import com.OS.ClinicOs.shared.dto.PageResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.ResponseStatus;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping({"/admin/cabinets" , "/api/admin/cabinets"})
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class AdminCabinetApi {

    private final AdminCabinetService adminCabinetService;
    private final AdminDashboardService adminDashboardService;

    public AdminCabinetApi(
            AdminCabinetService adminCabinetService ,
            AdminDashboardService adminDashboardService
    ){
        this.adminCabinetService = adminCabinetService ;
        this.adminDashboardService = adminDashboardService ;
    }

    // dashboard : statistiques globales de la plateforme :
    @GetMapping({"/statistiques" , "/stats"})
    public AdminDashboardResponse getStatistiquesGlobales(
            @AuthenticationPrincipal UserDetails userConnecte
    ){
        return this.adminDashboardService.getStatistiquesGlobales(userConnecte) ;
    }

    // tous les cabinets de la plateforme :
    @GetMapping({"","/"})
    public List<AdminCabinetResponse> getTousLesCabinets(
            @AuthenticationPrincipal UserDetails userConnecte
    ){
        return this.adminCabinetService.getTousLesCabinets(userConnecte) ;
    }

    // cabinets filtres (statut, ville, specialite, recherche) :
    @GetMapping("/recherche")
    public List<AdminCabinetResponse> searchCabinets(
            @RequestParam(required = false) Status statut ,
            @RequestParam(required = false) String ville ,
            @RequestParam(required = false) String specialite ,
            @RequestParam(required = false) String recherche ,
            @AuthenticationPrincipal UserDetails userConnecte
    ){
        return this.adminCabinetService.searchCabinets(statut , ville , specialite , recherche , userConnecte) ;
    }

    @GetMapping("/page")
    public PageResponse<AdminCabinetResponse> searchCabinetsPage(
            @RequestParam(required = false) Status statut ,
            @RequestParam(required = false) String ville ,
            @RequestParam(required = false) String specialite ,
            @RequestParam(required = false) String recherche ,
            @RequestParam(defaultValue = "0") int page ,
            @RequestParam(defaultValue = "20") int size ,
            @AuthenticationPrincipal UserDetails userConnecte
    ){
        return this.adminCabinetService.searchCabinetsPage(
                statut , ville , specialite , recherche , page , size , userConnecte);
    }

    // fiche complete d'un cabinet :
    @GetMapping("/{cabinetId}")
    public AdminCabinetDetailResponse getCabinetDetail(
            @PathVariable UUID cabinetId ,
            @AuthenticationPrincipal UserDetails userConnecte
    ){
        return this.adminCabinetService.getCabinetDetail(cabinetId , userConnecte) ;
    }

    // activer un cabinet :
    @PatchMapping("/{cabinetId}/activer")
    public AdminCabinetResponse activerCabinet(
            @PathVariable UUID cabinetId ,
            @AuthenticationPrincipal UserDetails userConnecte
    ){
        return this.adminCabinetService.activerCabinet(cabinetId , userConnecte) ;
    }

    // suspendre un cabinet :
    @PatchMapping("/{cabinetId}/suspendre")
    @ResponseStatus(HttpStatus.OK)
    public ResponseEntity<AdminCabinetResponse> suspendreCabinet(
            @PathVariable UUID cabinetId ,
            @AuthenticationPrincipal UserDetails userConnecte
    ){
        return ResponseEntity.ok(this.adminCabinetService.suspendreCabinet(cabinetId , userConnecte)) ;
    }
}
