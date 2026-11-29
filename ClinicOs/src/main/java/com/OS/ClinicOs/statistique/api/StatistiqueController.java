package com.OS.ClinicOs.statistique.api;

import com.OS.ClinicOs.statistique.dto.ActivitePoint;
import com.OS.ClinicOs.statistique.dto.RepartitionSpecialite;
import com.OS.ClinicOs.statistique.dto.StatistiqueAccepterResponse;
import com.OS.ClinicOs.statistique.dto.StatistiqueCabinetResponse;
import com.OS.ClinicOs.statistique.dto.StatistiquePersonnelResponse;
import com.OS.ClinicOs.statistique.dto.StatistiqueRendezvousResponse;
import com.OS.ClinicOs.statistique.dto.TopMedecin;
import com.OS.ClinicOs.statistique.services.StatistiqueService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

/**
 * Endpoints du dashboard admin cabinet. Le role ouvre l'acces a l'endpoint,
 * le service verifie ensuite que les donnees appartiennent bien au cabinet
 * de l'appelant (ou a son propre cabinet pour un medecin/secretaire).
 */


@RestController
@RequestMapping({"/statistique", "/api/statistique"})
@PreAuthorize("hasAnyRole('ADMIN', 'MEDECIN', 'SECRETAIRE', 'SUPER_ADMIN')")
public class StatistiqueController {

    private final StatistiqueService statistiqueService;

    public StatistiqueController(StatistiqueService statistiqueService) {
        this.statistiqueService = statistiqueService;
    }

    @GetMapping("/dashboard")
    public StatistiqueCabinetResponse getTableauDeBord(
            @AuthenticationPrincipal UserDetails userConnecte,
            @RequestParam(required = false) UUID cabinetId
    ) {
        return statistiqueService.getTableauDeBord(cabinetId, userConnecte);
    }

    @GetMapping("/rendez-vous")
    public StatistiqueRendezvousResponse getRendezvous(
            @AuthenticationPrincipal UserDetails userConnecte,
            @RequestParam(required = false) UUID cabinetId
    ) {
        return statistiqueService.getRendezvous(cabinetId, userConnecte);
    }

    @GetMapping("/rendez-vous/accepter")
    public StatistiqueAccepterResponse getRendezvousAccepter(
            @AuthenticationPrincipal UserDetails userConnecte,
            @RequestParam(required = false) UUID cabinetId
    ) {
        return statistiqueService.getRendezvousAccepter(cabinetId, userConnecte);
    }

    @GetMapping("/personnel")
    public StatistiquePersonnelResponse getPersonnel(
            @AuthenticationPrincipal UserDetails userConnecte,
            @RequestParam(required = false) UUID cabinetId
    ) {
        return statistiqueService.getPersonnel(cabinetId, userConnecte);
    }

    @GetMapping("/activite")
    public List<ActivitePoint> getActivite(
            @AuthenticationPrincipal UserDetails userConnecte,
            @RequestParam(required = false) UUID cabinetId
    ) {
        return statistiqueService.getActiviteJournaliere(cabinetId, userConnecte);
    }

    @GetMapping("/medecins/top")
    public List<TopMedecin> getTopMedecins(
            @AuthenticationPrincipal UserDetails userConnecte,
            @RequestParam(required = false) UUID cabinetId
    ) {
        return statistiqueService.getTopMedecins(cabinetId, userConnecte);
    }

    @GetMapping("/specialites")
    public List<RepartitionSpecialite> getSpecialites(
            @AuthenticationPrincipal UserDetails userConnecte,
            @RequestParam(required = false) UUID cabinetId
    ) {
        return statistiqueService.getRepartitionSpecialites(cabinetId, userConnecte);
    }
}
