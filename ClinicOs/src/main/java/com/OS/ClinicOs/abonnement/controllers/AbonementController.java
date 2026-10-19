package com.OS.ClinicOs.abonnement.controllers;


import com.OS.ClinicOs.abonnement.Dto.AbonnementMessageResponse;
import com.OS.ClinicOs.abonnement.Dto.AbonnementResponse;
import com.OS.ClinicOs.abonnement.Dto.ChangerPlanRequest;
import com.OS.ClinicOs.abonnement.Dto.PaiementResponse;
import com.OS.ClinicOs.abonnement.Dto.PlanAbonnementResponse;
import com.OS.ClinicOs.abonnement.Dto.QuotaUsageResponse;
import com.OS.ClinicOs.abonnement.services.AbonementService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping({"/abonnements", "/api/abonnements"})
public class AbonementController {

    private final AbonementService abonementService ;

    public AbonementController(AbonementService abonementService){
        this.abonementService = abonementService ;
    }

    @GetMapping("/plans")
    public List<PlanAbonnementResponse> getPlansActifs(){
        return this.abonementService.getPlansActifs() ;
    }

    @GetMapping("/{cabinetId}")
    public AbonnementResponse getAbonnement(@PathVariable UUID cabinetId , @AuthenticationPrincipal UserDetails userConnecte){
        return this.abonementService.getAbonnementParCabinet(cabinetId , userConnecte) ;
    }

    @GetMapping("/{cabinetId}/historique")
    public List<AbonnementResponse> getHistorique(@PathVariable UUID cabinetId , @AuthenticationPrincipal UserDetails userConnecte){
        return this.abonementService.getHistoriqueAbonnements(cabinetId , userConnecte) ;
    }

    @GetMapping("/{cabinetId}/paiements")
    public List<PaiementResponse> getPaiements(@PathVariable UUID cabinetId , @AuthenticationPrincipal UserDetails userConnecte){
        return this.abonementService.getPaiementsParCabinet(cabinetId , userConnecte) ;
    }

    @GetMapping("/{cabinetId}/quota")
    public QuotaUsageResponse getQuotaUsage(@PathVariable UUID cabinetId , @AuthenticationPrincipal UserDetails userConnecte){
        return this.abonementService.getQuotaUsage(cabinetId , userConnecte) ;
    }

    @PostMapping("/{cabinetId}/gratuit")
    public AbonnementResponse creerAbonnementGratuit(@PathVariable UUID cabinetId , @AuthenticationPrincipal UserDetails userConnecte){
        return this.abonementService.creerAbonnementGratuit(cabinetId , userConnecte) ;
    }

    @PatchMapping("/{cabinetId}/plan")
    public AbonnementResponse changerPlan(
            @PathVariable UUID cabinetId ,
            @Valid @RequestBody ChangerPlanRequest request ,
            @AuthenticationPrincipal UserDetails userConnecte
    ){
        return this.abonementService.changerPlan(cabinetId , request , userConnecte) ;
    }

    @PatchMapping("/{cabinetId}/suspendre")
    public AbonnementResponse suspendre(@PathVariable UUID cabinetId , @AuthenticationPrincipal UserDetails userConnecte){
        return this.abonementService.suspendreAbonnement(cabinetId , userConnecte) ;
    }

    @PatchMapping("/{cabinetId}/reactiver")
    public AbonnementResponse reactiver(@PathVariable UUID cabinetId , @AuthenticationPrincipal UserDetails userConnecte){
        return this.abonementService.reactiverAbonnement(cabinetId , userConnecte) ;
    }

    @PatchMapping("/{cabinetId}/annuler")
    public AbonnementMessageResponse annuler(@PathVariable UUID cabinetId , @AuthenticationPrincipal UserDetails userConnecte){
        return this.abonementService.annulerAbonnement(cabinetId , userConnecte) ;
    }

    @PatchMapping("/{cabinetId}/expire")
    public AbonnementResponse expirer(@PathVariable UUID cabinetId , @AuthenticationPrincipal UserDetails userConnecte){
        return this.abonementService.expirerAbonnement(cabinetId , userConnecte) ;
    }
}
