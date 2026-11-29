package com.OS.ClinicOs.abonnement.tool;

import com.OS.ClinicOs.abonnement.dto.AbonnementResponse;
import com.OS.ClinicOs.abonnement.dto.PaiementResponse;
import com.OS.ClinicOs.abonnement.dto.PlanAbonnementResponse;
import com.OS.ClinicOs.abonnement.entity.Abonnement;
import com.OS.ClinicOs.abonnement.entity.Paiement;
import com.OS.ClinicOs.abonnement.entity.Plan_Abonnement;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/** Convertit les entites d'abonnement en DTO de reponse. */
@Component
public class Mapper {

    private static final String DEVISE = "MAD";

    public AbonnementResponse toResponse(Abonnement abonnement){
        Plan_Abonnement plan = abonnement.getPlan() ;
        BigDecimal montant = plan != null ? plan.getPrixMensuel() : null ;

        return new AbonnementResponse(
                abonnement.getId() ,
                abonnement.getCabinet() != null ? abonnement.getCabinet().getId() : null ,
                plan != null ? plan.getCode() : null ,
                plan != null ? plan.getName() : null ,
                abonnement.getStatus() ,
                montant ,
                DEVISE ,
                abonnement.getDateDebut() ,
                abonnement.getDateFin() ,
                abonnement.getDateAnnulation() ,
                abonnement.getProchainFacturation()
        ) ;
    }

    public PlanAbonnementResponse toPlanResponse(Plan_Abonnement plan){
        return new PlanAbonnementResponse(
                plan.getId() ,
                plan.getCode() ,
                plan.getName() ,
                plan.getDescription() ,
                plan.getPrixMensuel() ,
                plan.getPrixAnnuel() ,
                plan.getMaxSecretaires() ,
                plan.getMaxPatients() ,
                plan.getMaxRdvMensuels() ,
                plan.getFonctionnalites() ,
                plan.isActif()
        ) ;
    }

    public PaiementResponse toPaiementResponse(Paiement paiement){
        return new PaiementResponse(
                paiement.getId() ,
                paiement.getAbonnement() != null ? paiement.getAbonnement().getId() : null ,
                paiement.getCabinet() != null ? paiement.getCabinet().getId() : null ,
                paiement.getStripePaymentId() ,
                paiement.getMontant() ,
                paiement.getDevis() ,
                paiement.getStatus() ,
                paiement.getDatePaiement()
        ) ;
    }
}
