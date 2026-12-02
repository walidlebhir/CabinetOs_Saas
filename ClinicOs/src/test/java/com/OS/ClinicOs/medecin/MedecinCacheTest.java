package com.OS.ClinicOs.medecin;

import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.cabinet.repository.CabinetRepository;
import com.OS.ClinicOs.medecin.dto.MedecinRequest;
import com.OS.ClinicOs.medecin.dto.MedecinSelfUpdateRequest;
import com.OS.ClinicOs.medecin.entity.Medecin;
import com.OS.ClinicOs.medecin.repository.MedecinRepository;
import com.OS.ClinicOs.medecin.services.MedcinServiceImp;
import com.OS.ClinicOs.notification.services.NotificationService;
import com.OS.ClinicOs.shared.config.RedisCacheErrorHandler;
import com.OS.ClinicOs.shared.email.EmailService;
import com.OS.ClinicOs.shared.utils.PasswordGenerator;
import com.OS.ClinicOs.user.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.CachingConfigurer;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.cache.interceptor.CacheErrorHandler;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class MedecinCacheTest {
    private final UUID cabinetId = UUID.randomUUID();
    private final MedecinRepository doctors = mock(MedecinRepository.class);
    private final CabinetRepository cabinets = mock(CabinetRepository.class);
    private AnnotationConfigApplicationContext context;
    private MedcinServiceImp service;
    private Medecin doctor;

    @TestConfiguration
    @EnableCaching(proxyTargetClass = true)
    static class CacheConfig implements CachingConfigurer {
        @Override public CacheErrorHandler errorHandler() { return new RedisCacheErrorHandler(); }
    }

    private void start(CacheManager manager) {
        context = new AnnotationConfigApplicationContext();
        context.register(CacheConfig.class);
        context.registerBean(CacheManager.class, () -> manager);
        context.registerBean(MedcinServiceImp.class, () -> new MedcinServiceImp(
                doctors, mock(UserRepository.class), cabinets, mock(PasswordEncoder.class),
                mock(EmailService.class), mock(PasswordGenerator.class), mock(NotificationService.class)));
        context.refresh();
        service = context.getBean(MedcinServiceImp.class);
    }

    @BeforeEach
    void fixtures() {
        Cabinet cabinet = Cabinet.builder().id(cabinetId).nom("Cabinet").build();
        doctor = Medecin.builder().id(UUID.randomUUID()).nom("Nom").prenom("Prenom")
                .numeroOrder("ORD-1").cabinet(cabinet).build();
        when(cabinets.findById(cabinetId)).thenReturn(Optional.of(cabinet));
        when(doctors.save(any(Medecin.class))).thenAnswer(call -> call.getArgument(0));
        when(doctors.findByCabinet_Id(cabinetId)).thenReturn(List.of(doctor));
        when(doctors.findByCabinet_Id(eq(cabinetId), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(doctor)));
    }

    @AfterEach void close() { if (context != null) context.close(); }

    private void primeLists() {
        service.getALlMedecinByCabinet(cabinetId);
        service.getALlMedecinByCabinet(cabinetId, 0, 20);
        service.getALlMedecinByCabinet(cabinetId);
        service.getALlMedecinByCabinet(cabinetId, 0, 20);
        verify(doctors).findByCabinet_Id(cabinetId);
        verify(doctors).findByCabinet_Id(eq(cabinetId), any(Pageable.class));
    }

    private void assertListsReload() {
        service.getALlMedecinByCabinet(cabinetId);
        service.getALlMedecinByCabinet(cabinetId, 0, 20);
        verify(doctors, times(2)).findByCabinet_Id(cabinetId);
        verify(doctors, times(2)).findByCabinet_Id(eq(cabinetId), any(Pageable.class));
    }

    @Test void creationInvalidatesBothListFormats() {
        start(new ConcurrentMapCacheManager("medecins"));
        primeLists();
        service.CreateMedecin(new MedecinRequest("Nom", "Prenom", "Generaliste", "ORD-2",
                null, null, 1, cabinetId));
        assertListsReload();
    }

    @Test void profileUpdateHasAValidCacheKeyAndInvalidatesLists() {
        start(new ConcurrentMapCacheManager("medecins"));
        primeLists();
        service.UpdateMonProfil(doctor, new MedecinSelfUpdateRequest("Cardiologie", null, null, 5));
        assertListsReload();
    }

    @Test void csvImportInvalidatesPagedAndUnpagedLists() {
        start(new ConcurrentMapCacheManager("medecins"));
        primeLists();
        var file = new MockMultipartFile("file", "medecins.csv", "text/csv",
                "nom,prenom,specialite,numeroOrder\nNom,Prenom,Generaliste,ORD-2\n".getBytes(StandardCharsets.UTF_8));
        service.importMedecins(file, cabinetId);
        assertListsReload();
    }

    @Test void unavailableCacheDoesNotPreventDatabaseReadsOrWrites() {
        Cache broken = mock(Cache.class);
        when(broken.getName()).thenReturn("medecins");
        when(broken.get(any())).thenThrow(new IllegalStateException("offline"));
        doThrow(new IllegalStateException("offline")).when(broken).put(any(), any());
        doThrow(new IllegalStateException("offline")).when(broken).clear();
        CacheManager manager = mock(CacheManager.class);
        when(manager.getCache("medecins")).thenReturn(broken);
        start(manager);
        assertEquals(1, service.getALlMedecinByCabinet(cabinetId).size());
        assertDoesNotThrow(() -> service.UpdateMonProfil(doctor,
                new MedecinSelfUpdateRequest("Cardiologie", null, null, 5)));
        verify(doctors).findByCabinet_Id(cabinetId);
        verify(doctors).save(doctor);
    }
}
