package com.OS.ClinicOs.Security;

import com.OS.ClinicOs.Security.filters.JwtFilter;
import com.OS.ClinicOs.patient.Api.PatientDossierController;
import com.OS.ClinicOs.patient.Services.PatientDossierValidationService;
import com.OS.ClinicOs.dossiermedical.apis.DossierAffectationController;
import com.OS.ClinicOs.dossiermedical.services.DossierAffectationService;
import com.OS.ClinicOs.Security.jwt.JwtService;
import com.OS.ClinicOs.abonnement.controllers.AbonementController;
import com.OS.ClinicOs.abonnement.services.AbonementService;
import com.OS.ClinicOs.audit.api.AuditApi;
import com.OS.ClinicOs.audit.services.AuditService;
import com.OS.ClinicOs.home.api.HomeApi;
import com.OS.ClinicOs.home.services.HomeService;
import com.OS.ClinicOs.medecin.api.MedecinController;
import com.OS.ClinicOs.medecin.api.Medecin_AdminController;
import com.OS.ClinicOs.medecin.services.Interface.MedecinService;
import com.OS.ClinicOs.patient.Api.PatientApi;
import com.OS.ClinicOs.patient.Services.PatientService;
import com.OS.ClinicOs.secretaire.api.SecratireAdminController;
import com.OS.ClinicOs.secretaire.api.SecretaireController;
import com.OS.ClinicOs.secretaire.service.SecrutaireService;
import com.OS.ClinicOs.shared.config.RateLimitingConifg;
import com.OS.ClinicOs.shared.config.SecurityConfiguration;
import com.OS.ClinicOs.shared.storage.FileStorageService;
import com.OS.ClinicOs.user.entity.Enum.Role;
import com.OS.ClinicOs.user.services.CustomUserDetailsService;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.Set;
import java.util.stream.Stream;

import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {
        PatientDossierController.class, DossierAffectationController.class,
        PatientApi.class, Medecin_AdminController.class, SecratireAdminController.class,
        MedecinController.class, SecretaireController.class, HomeApi.class,
        AbonementController.class, AuditApi.class
})
// RateLimitinFIlter being a servlet Filter, @WebMvcTest instantiates it and
// therefore needs the Bandwidth bean provided by RateLimitingConifg.
@Import({SecurityConfiguration.class, JwtFilter.class, RateLimitingConifg.class})
class RoleAuthorizationTest {

    @Autowired private MockMvc mvc;

    @MockitoBean private CustomUserDetailsService userDetailsService;
    @MockitoBean private JwtService jwtService;
    @MockitoBean private PatientService patientService;
    @MockitoBean private PatientDossierValidationService validationService;
    @MockitoBean private DossierAffectationService affectationService;
    @MockitoBean private MedecinService medecinService;
    @MockitoBean private SecrutaireService secretaireService;
    @MockitoBean private CurrentMedecinProvider currentMedecin;
    @MockitoBean private CurrentSecretaireProvider currentSecretaire;
    @MockitoBean private FileStorageService fileStorageService;
    @MockitoBean private HomeService homeService;
    @MockitoBean private AbonementService abonementService;
    @MockitoBean private AuditService auditService;

    private static final String RESOURCE_ID = "00000000-0000-0000-0000-000000000001";

    static Stream<Arguments> roleCases() {
        return Stream.of(
                new Endpoint("/api/patient/dossiers/demandes", Set.of(Role.PATIENT)),
                new Endpoint("/patient/dossiers", Set.of(Role.PATIENT)),
                new Endpoint("/dossie/medicale/affectations", Set.of(Role.ADMIN, Role.MEDECIN)),
                new Endpoint("/api/patient/info", Set.of(Role.PATIENT)),
                new Endpoint("/patient/info", Set.of(Role.PATIENT)),
                new Endpoint("/Admin/api/medecin/" + RESOURCE_ID, Set.of(Role.ADMIN)),
                new Endpoint("/Admin/api/secretaire/all", Set.of(Role.ADMIN)),
                new Endpoint("/api/medecin/me", Set.of(Role.ADMIN, Role.MEDECIN)),
                new Endpoint("/api/secretaire/me", Set.of(Role.SECRETAIRE)),
                new Endpoint("/api/abonnements/" + RESOURCE_ID, Set.of(Role.ADMIN, Role.SUPER_ADMIN)),
                new Endpoint("/api/audit/logs", Set.of(Role.SUPER_ADMIN))
        ).flatMap(endpoint -> Arrays.stream(Role.values())
                .map(role -> Arguments.of(endpoint.path(), role, endpoint.roles().contains(role))));
    }

    @ParameterizedTest(name = "{1} requests {0}, allowed={2}")
    @MethodSource("roleCases")
    void enforcesRolesThroughHttpAndMethodSecurity(String path, Role role, boolean allowed) throws Exception {
        mvc.perform(get(path).with(user("user@example.com").roles(role.name())))
                .andExpect(status().is(allowed ? 200 : 403));

        if (!allowed) {
            verifyNoInteractions(patientService, medecinService, secretaireService,
                    currentMedecin, currentSecretaire, abonementService, auditService);
        }
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "/api/patient/info", "/patient/info", "/api/medecin/me",
            "/Admin/api/secretaire/all", "/api/secretaire/me", "/api/audit/logs"
    })
    void rejectsAnonymousRequests(String path) throws Exception {
        mvc.perform(get(path)).andExpect(status().isUnauthorized());
        verifyNoInteractions(patientService, medecinService, secretaireService,
                currentMedecin, currentSecretaire, auditService);
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "/home/cabinets", "/api/home/cabinets", "/abonnements/plans", "/api/abonnements/plans"
    })
    void preservesPublicBrowsing(String path) throws Exception {
        mvc.perform(get(path)).andExpect(status().isOk());
    }

    private record Endpoint(String path, Set<Role> roles) {}
}
