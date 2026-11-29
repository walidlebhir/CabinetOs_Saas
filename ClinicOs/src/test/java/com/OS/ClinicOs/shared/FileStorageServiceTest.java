package com.OS.ClinicOs.shared;

import com.OS.ClinicOs.shared.config.FileStorageProperties;
import com.OS.ClinicOs.shared.storage.FileStorageService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.core.io.Resource;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class FileStorageServiceTest {

    @TempDir
    Path tempDir;

    private FileStorageService fileStorageService;

    @BeforeEach
    void setUp() {
        FileStorageProperties properties = new FileStorageProperties();
        properties.setDir(tempDir.toString());
        fileStorageService = new FileStorageService(properties);
        fileStorageService.init();
    }

    @Test
    void init_creeLeRepertoire() {
        assertTrue(Files.isDirectory(tempDir));
    }

    @Test
    void storeProfilePhoto_stockeLeFichier() throws IOException {
        MultipartFile file = new MockMultipartFile(
                "file", "photo.png", "image/png", "donnees".getBytes());

        String filename = fileStorageService.storeProfilePhoto(file);

        assertTrue(filename.startsWith("profiles/"));
        assertTrue(filename.endsWith(".png"));
        assertTrue(Files.exists(tempDir.resolve(filename)));
    }

    @Test
    void storeProfilePhoto_extensionInvalide_utiliseJpg() throws IOException {
        MultipartFile file = new MockMultipartFile(
                "file", "document.txt", "text/plain", "donnees".getBytes());

        assertTrue(fileStorageService.storeProfilePhoto(file).endsWith(".jpg"));
    }

    @Test
    void storeProfilePhoto_fichierVide_lanceException() {
        MultipartFile file = new MockMultipartFile(
                "file", "photo.png", "image/png", new byte[0]);

        assertThrows(IllegalArgumentException.class,
                () -> fileStorageService.storeProfilePhoto(file));
    }

    @Test
    void storeProfilePhoto_fichierNull_lanceException() {
        assertThrows(IllegalArgumentException.class,
                () -> fileStorageService.storeProfilePhoto(null));
    }

    @Test
    void storeDossierFolder_stockeTousLesFichiers() throws IOException {
        UUID dossierId = UUID.randomUUID();
        List<MultipartFile> files = List.of(
                new MockMultipartFile("files", "analyse.pdf", "application/pdf", "pdf".getBytes()),
                new MockMultipartFile("files", "ordonnnance.docx",
                        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                        "docx".getBytes()));

        List<String> chemins = fileStorageService.storeDossierFolder(dossierId, files);

        assertEquals(2, chemins.size());
        assertTrue(chemins.get(0).startsWith("dossiers/" + dossierId + "/"));
        assertTrue(chemins.get(0).endsWith(".pdf"));
        assertTrue(chemins.get(1).endsWith(".docx"));
        for (String chemin : chemins) {
            assertTrue(Files.exists(tempDir.resolve(chemin)));
            assertEquals("/uploads/" + chemin, fileStorageService.getUrlFor(chemin));
        }
    }

    @Test
    void storeDossierFolder_listeVide_lanceException() {
        assertThrows(IllegalArgumentException.class,
                () -> fileStorageService.storeDossierFolder(UUID.randomUUID(), List.of()));
    }

    @Test
    void storeDossierFolder_nomDeFichierInvalide_lanceException() {
        MultipartFile file = new MockMultipartFile(
                "files", "sous-dossier/fichier.pdf", "application/pdf", "contenu".getBytes());

        assertThrows(IllegalArgumentException.class,
                () -> fileStorageService.storeDossierFolder(UUID.randomUUID(), List.of(file)));
    }

    @Test
    void getUrlFor_retourneLUrlDuFichier() {
        assertEquals("/uploads/profiles/photo.png",
                fileStorageService.getUrlFor("profiles/photo.png"));
        assertEquals("/uploads/profiles/photo.png",
                fileStorageService.getUrlFor("/profiles/photo.png"));
    }

    @Test
    void getUrlFor_fichierVide_retourneNull() {
        assertNull(fileStorageService.getUrlFor(null));
        assertNull(fileStorageService.getUrlFor("  "));
    }

    @Test
    void loadAsResource_fichierExistant_retourneLaRessource() throws IOException {
        Path fichier = tempDir.resolve("photo.png");
        Files.writeString(fichier, "donnees");

        Resource resource = fileStorageService.loadAsResource("photo.png");

        assertTrue(resource.exists());
        assertTrue(resource.isReadable());
    }

    @Test
    void loadAsResource_fichierInexistant_lanceException() {
        assertThrows(RuntimeException.class,
                () -> fileStorageService.loadAsResource("absent.png"));
    }

    @Test
    void loadAsResource_cheminInvalide_lanceException() {
        assertThrows(RuntimeException.class,
                () -> fileStorageService.loadAsResource("../secret.txt"));
    }

    @Test
    void getUrlFor_fichierNonNull_retourneUneUrl() {
        assertNotNull(fileStorageService.getUrlFor("profiles/a.webp"));
    }
}
