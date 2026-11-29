package com.OS.ClinicOs.admin.api;

import com.OS.ClinicOs.abonnement.entity.Enum.StatusAbonnement;
import com.OS.ClinicOs.admin.dto.AdminAbonnementResponse;
import com.OS.ClinicOs.admin.dto.AdminPlanResponse;
import com.OS.ClinicOs.admin.services.AdminAbonnementService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping({"/admin/abonnements" , "/api/admin/abonnements"})
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class AdminAbonnementApi {

    private final AdminAbonnementService adminAbonnementService;

    public AdminAbonnementApi(AdminAbonnementService adminAbonnementService){
        this.adminAbonnementService = adminAbonnementService ;
    }

    // catalogue des plans de la plateforme :
    @GetMapping({"/plans" , "/plans-abonnement"})
    public List<AdminPlanResponse> getTousLesPlans(
            @AuthenticationPrincipal UserDetails userConnecte
    ){
        return this.adminAbonnementService.getTousLesPlans(userConnecte) ;
    }

    // tous les abonnements de la plateforme :
    @GetMapping({"","/"})
    public List<AdminAbonnementResponse> getTousLesAbonnements(
            @RequestParam(required = false) StatusAbonnement statut ,
            @RequestParam(required = false) String planCode ,
            @RequestParam(required = false) UUID cabinetId ,
            @RequestParam(required = false) String recherche ,
            @AuthenticationPrincipal UserDetails userConnecte
    ){
        return this.adminAbonnementService.getTousLesAbonnements(
                statut , planCode , cabinetId , recherche , userConnecte
        ) ;
    }

    // abonnements souscrits pour un plan donne :
    @GetMapping("/plans/{planId}/abonnements")
    public List<AdminAbonnementResponse> getAbonnementsDuPlan(
            @PathVariable UUID planId ,
            @AuthenticationPrincipal UserDetails userConnecte
    ){
        return this.adminAbonnementService.getAbonnementsDuPlan(planId , userConnecte) ;
    }
}
