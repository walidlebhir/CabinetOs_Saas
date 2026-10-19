package com.OS.ClinicOs.cabinet.APi;

import com.OS.ClinicOs.cabinet.Dto.CabinetInfoResponse;
import com.OS.ClinicOs.cabinet.Dto.CabinetStaffStatsResponse;
import com.OS.ClinicOs.cabinet.Dto.CabinetStaffUserResponse;
import com.OS.ClinicOs.cabinet.Services.CabinetStaffService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

/**
 * Consultation des informations du cabinet et de son personnel depuis l'espace
 * admin. L'annotation limite l'acces aux roles ADMIN et SUPER_ADMIN, mais la
 * verite reste le {@link com.OS.ClinicOs.cabinet.Services.CabinetAdminGuard} :
 * un SUPER_ADMIN est ici autorise, et un ADMIN doit bien etre le proprietaire
 * du cabinet vise.
 */
@RestController
@RequestMapping({"/cabinet/staff", "/api/cabinet/staff"})
@PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
public class CabinetStaffApi {

    private final CabinetStaffService cabinetStaffService;

    public CabinetStaffApi(CabinetStaffService cabinetStaffService) {
        this.cabinetStaffService = cabinetStaffService;
    }

    // informations generales du cabinet :
    @GetMapping("/{cabinetId}/infos")
    public CabinetInfoResponse getInfos(
            @PathVariable UUID cabinetId,
            @AuthenticationPrincipal UserDetails userConnecte
    ) {
        return this.cabinetStaffService.getInfosCabinet(cabinetId, userConnecte);
    }

    // comptes du cabinet : admin, medecins et secretaires :
    @GetMapping("/{cabinetId}/users")
    public List<CabinetStaffUserResponse> getUsers(
            @PathVariable UUID cabinetId,
            @AuthenticationPrincipal UserDetails userConnecte
    ) {
        return this.cabinetStaffService.getPersonnel(cabinetId, userConnecte);
    }

    // repartition du personnel par role et par etat :
    @GetMapping("/{cabinetId}/users/statistiques")
    public CabinetStaffStatsResponse getStats(
            @PathVariable UUID cabinetId,
            @AuthenticationPrincipal UserDetails userConnecte
    ) {
        return this.cabinetStaffService.getStatsPersonnel(cabinetId, userConnecte);
    }
}
