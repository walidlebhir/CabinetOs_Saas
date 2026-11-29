package com.OS.ClinicOs.admin.api;

import com.OS.ClinicOs.admin.dto.AdminUserResponse;
import com.OS.ClinicOs.admin.dto.AdminUsersStatsResponse;
import com.OS.ClinicOs.admin.services.AdminUserService;
import com.OS.ClinicOs.shared.dto.PageResponse;
import com.OS.ClinicOs.user.entity.Enum.Role;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping({"/admin/users" , "/api/admin/users"})
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class AdminUserApi {

    private final AdminUserService adminUserService;

    public AdminUserApi(AdminUserService adminUserService){
        this.adminUserService = adminUserService ;
    }

    // tous les comptes de la plateforme, pagines :
    @GetMapping({"","/"})
    public PageResponse<AdminUserResponse> getTousLesUsers(
            @RequestParam(required = false) Role role ,
            @RequestParam(required = false) Boolean actif ,
            @RequestParam(required = false) String recherche ,
            @RequestParam(defaultValue = "0") int page ,
            @RequestParam(defaultValue = "20") int size ,
            @AuthenticationPrincipal UserDetails userConnecte
    ){
        // page et size sont defensivement reassembles par le service :
        // une valeur negative ou hors plafond ne doit pas produire une erreur 500.
        return this.adminUserService.getTousLesUsers(role , actif , recherche , page , size , userConnecte) ;
    }

    // repartition des comptes par role :
    @GetMapping("/statistiques")
    public AdminUsersStatsResponse getUsersStats(
            @AuthenticationPrincipal UserDetails userConnecte
    ){
        return this.adminUserService.getUsersStats(userConnecte) ;
    }
}
