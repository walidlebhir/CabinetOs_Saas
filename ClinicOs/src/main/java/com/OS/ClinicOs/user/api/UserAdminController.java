package com.OS.ClinicOs.user.api;

import org.springframework.security.access.prepost.PreAuthorize;
import com.OS.ClinicOs.user.services.AcountService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/Admin/api/user")
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
public class UserAdminController {

    private final AcountService acountService;

    public UserAdminController(AcountService acountService) {
        this.acountService = acountService;
    }

    @PatchMapping("/deactivate/{id}")
    public ResponseEntity<String> DeactivateAccount(@PathVariable UUID id) {
        return this.acountService.deactivateAccount(id);
    }

    @PatchMapping("/activate/{id}")
    public ResponseEntity<String> ActivateAccount(@PathVariable UUID id) {
        return this.acountService.activateAccount(id);
    }
}
