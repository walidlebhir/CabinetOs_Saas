package com.OS.ClinicOs.cabinet.api;


import org.springframework.security.access.prepost.PreAuthorize;
import com.OS.ClinicOs.cabinet.dto.CabinetEmailConfigRequest;
import com.OS.ClinicOs.cabinet.dto.CabinetEmailConfigResponse;
import com.OS.ClinicOs.cabinet.dto.CabinetRequestDto;
import com.OS.ClinicOs.cabinet.dto.CabinetResponse;
import com.OS.ClinicOs.cabinet.service.CabinetConfigService;
import com.OS.ClinicOs.shared.dto.PageResponse;
import com.OS.ClinicOs.shared.email.EmailService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping({"/config/cabinet", "/api/config/cabinet"})
@PreAuthorize("hasRole('ADMIN')")
public class CabinetConfigApi {

    private  final CabinetConfigService cabinetservice ;
    private  final EmailService emailService ;

    public CabinetConfigApi(
            CabinetConfigService cabinetservice,
            EmailService emailService
    ){
        this.cabinetservice = cabinetservice ;
        this.emailService = emailService ;
    }

    // creer un nouveau cabinet
    @PostMapping("/create")
    public ResponseEntity<String> CreateNewConfigCabinet(
            @Valid @RequestBody CabinetRequestDto cabinetrequest ,
            @AuthenticationPrincipal UserDetails user_conect
            ){
        return  this.cabinetservice.CreateNewCabinet(cabinetrequest , user_conect) ;
   }

   // lister les cabinets de l'admin connecte
   @GetMapping("/list")
   public List<CabinetResponse> ShowMesCabinets(
           @AuthenticationPrincipal UserDetails user_conect
   ){
        return this.cabinetservice.getMesCabinets(user_conect) ;
   }

   @GetMapping("/list/page")
   public PageResponse<CabinetResponse> ShowMesCabinetsPage(
           @AuthenticationPrincipal UserDetails user_conect,
           @RequestParam(defaultValue = "0") int page,
           @RequestParam(defaultValue = "20") int size
   ){
        return this.cabinetservice.getMesCabinetsPage(user_conect, page, size);
   }

   // consulter un cabinet par son id
   @GetMapping("/{cabinetId}")
   public CabinetResponse ShowCabinet(
           @PathVariable UUID cabinetId ,
           @AuthenticationPrincipal UserDetails user_conect
   ){
        return this.cabinetservice.getCabinet(cabinetId , user_conect) ;
   }

   // mettre a jour la configuration d'un cabinet
   @PutMapping("/{cabinetId}")
   public ResponseEntity<String> UpdateCabinet(
           @PathVariable UUID cabinetId ,
           @Valid @RequestBody CabinetRequestDto cabinetrequest ,
           @AuthenticationPrincipal UserDetails user_conect
   ){
        return this.cabinetservice.UpdateCabinet(cabinetId , cabinetrequest , user_conect) ;
   }

   // activer un cabinet
   @PatchMapping("/{cabinetId}/activate")
   public ResponseEntity<String> ActiverCabinet(
           @PathVariable UUID cabinetId ,
           @AuthenticationPrincipal UserDetails user_conect
   ){
        return this.cabinetservice.ActiverCabinet(cabinetId , user_conect) ;
   }

   // desactiver un cabinet
   @PatchMapping("/{cabinetId}/deactivate")
   public ResponseEntity<String> DesactiverCabinet(
           @PathVariable UUID cabinetId ,
           @AuthenticationPrincipal UserDetails user_conect
   ){
        return this.cabinetservice.DesactiverCabinet(cabinetId , user_conect) ;
   }

   // configurer l'email SMTP du cabinet pour l'envoi vers les clients
   @PostMapping("/{cabinetId}/email/config")
   public CabinetEmailConfigResponse ConfigurerEmailCabinet(
           @PathVariable UUID cabinetId ,
           @Valid @RequestBody CabinetEmailConfigRequest request ,
           @AuthenticationPrincipal UserDetails user_conect
   ){
        return this.emailService.configurerEmailCabinet(user_conect , cabinetId , request) ;
   }

   // mettre a jour la configuration email du cabinet
   @PutMapping("/{cabinetId}/email/config")
   public CabinetEmailConfigResponse UpdateEmailCabinet(
           @PathVariable UUID cabinetId ,
           @Valid @RequestBody CabinetEmailConfigRequest request ,
           @AuthenticationPrincipal UserDetails user_conect
   ){
        return this.emailService.configurerEmailCabinet(user_conect , cabinetId , request) ;
   }

   // consulter la configuration email du cabinet
   @GetMapping("/{cabinetId}/email/config")
   public CabinetEmailConfigResponse GetEmailCabinet(
           @PathVariable UUID cabinetId ,
           @AuthenticationPrincipal UserDetails user_conect
   ){
        return this.emailService.getConfigEmailCabinet(user_conect , cabinetId) ;
   }

   // desactiver l'envoi par l'email du cabinet (retour au mail plateforme)
   @PatchMapping("/{cabinetId}/email/deactivate")
   public CabinetEmailConfigResponse DesactiverEmailCabinet(
           @PathVariable UUID cabinetId ,
           @AuthenticationPrincipal UserDetails user_conect
   ){
        return this.emailService.desactiverEmailCabinet(user_conect , cabinetId) ;
   }

}
