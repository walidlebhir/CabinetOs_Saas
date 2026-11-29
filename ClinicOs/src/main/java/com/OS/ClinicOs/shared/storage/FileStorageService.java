package com.OS.ClinicOs.shared.storage;

import com.OS.ClinicOs.shared.config.FileStorageProperties;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.lang.Nullable;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

/**
 * Service de stockage des photos de profil et des documents medicals.
 *
 * <p>Deux modes, avec exactement les memes clefs et les memes URL publique
 * {@code /uploads/<key>} :</p>
 * <ul>
 *   <li><b>local</b> (defaut) : ecrit dans {@code app.upload.dir} — utilise en
 *       developpement et par les tests ;</li>
 *   <li><b>S3</b> : active par {@code S3_ENABLED=true} dans ECS. Les identifiants
 *       viennent du role IAM de la tache, aucune cle statique.</li>
 * </ul>
 */
@Service
public class FileStorageService {
    private final FileStorageProperties props;
    private final S3Client s3Client;
    private final String bucket;

    /** Constructeur utilise par les tests et le mode local. */
    public FileStorageService(FileStorageProperties props) {
        this(props, null, null);
    }

    /** Constructeur utilise par Spring (S3Client absent en mode local). */
    @Autowired
    public FileStorageService(
            FileStorageProperties props,
            @Nullable S3Client s3Client,
            @Value("${storage.s3.bucket:}") String bucket) {
        this.props = props;
        this.s3Client = s3Client;
        this.bucket = bucket == null ? "" : bucket.trim();
    }

    private boolean useS3() {
        return s3Client != null && !bucket.isBlank();
    }

    @PostConstruct
    public void init() {
        if (useS3()) {
            return;
        }
        try {
            Path root = Paths.get(props.getDir()).toAbsolutePath().normalize();
            Files.createDirectories(root);
        } catch (IOException e) {
            throw new RuntimeException("Could not initialize storage directory", e);
        }
    }

    public String storeProfilePhoto(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File is empty");
        }
        String original = StringUtils.cleanPath(Objects.requireNonNull(file.getOriginalFilename()));
        String ext = "";
        int dot = original.lastIndexOf('.');
        if (dot > 0 && dot < original.length() - 1) {
            ext = original.substring(dot).toLowerCase();
        }
        if (!(ext.equals(".jpg") || ext.equals(".jpeg") || ext.equals(".png") || ext.equals(".gif") || ext.equals(".webp"))) {
            ext = ".jpg";
        }
        String filename = "profiles/" + UUID.randomUUID() + ext;
        put(filename, file);
        return filename;
    }

    /**
     * Stocke l'ensemble des fichiers d'un dossier de documents medicals.
     *
     * @return la liste des clefs, dans le meme ordre que la liste fournie
     *         (chaque clef est de la forme {@code dossiers/<dossierId>/<uuid>/<uuid>.<extension>}).
     */
    public List<String> storeDossierFolder(UUID dossierId, List<MultipartFile> files) throws IOException {
        if (dossierId == null) {
            throw new IllegalArgumentException("Identifiant du dossier medical absent");
        }
        if (files == null || files.isEmpty()) {
            throw new IllegalArgumentException("Le dossier ne contient aucun fichier");
        }

        String folder = "dossiers/" + dossierId + "/" + UUID.randomUUID();
        List<String> storedFiles = new ArrayList<>();

        for (MultipartFile file : files) {
            if (file == null || file.isEmpty()) {
                throw new IllegalArgumentException("Le dossier contient un fichier vide");
            }

            String original = StringUtils.cleanPath(
                    Objects.requireNonNull(file.getOriginalFilename()));
            if (original.isBlank() || original.equals(".") || original.equals("..")
                    || original.contains("..") || original.contains("/") || original.contains("\\")) {
                throw new IllegalArgumentException("Nom de fichier invalide : " + original);
            }

            String extension = "";
            int dot = original.lastIndexOf('.');
            if (dot > 0 && dot < original.length() - 1) {
                extension = original.substring(dot).toLowerCase();
            }

            String filename = folder + "/" + UUID.randomUUID() + extension;
            put(filename, file);
            storedFiles.add(filename);
        }

        return storedFiles;
    }

    /** Ecrit un fichier dans S3 ou sur le disque, selon le mode actif. */
    private void put(String filename, MultipartFile file) throws IOException {
        if (useS3()) {
            String contentType = file.getContentType();
            if (contentType == null || contentType.isBlank()) {
                contentType = "application/octet-stream";
            }
            PutObjectRequest request = PutObjectRequest.builder()
                    .bucket(bucket)
                    .key(filename)
                    .contentType(contentType)
                    .contentLength(file.getSize())
                    .build();
            try (InputStream in = file.getInputStream()) {
                s3Client.putObject(request, RequestBody.fromInputStream(in, file.getSize()));
            }
            return;
        }

        Path root = Paths.get(props.getDir()).toAbsolutePath().normalize();
        Path dest = root.resolve(filename).normalize();
        if (!dest.startsWith(root)) {
            throw new IllegalArgumentException("Chemin de fichier invalide");
        }
        Files.createDirectories(dest.getParent());
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, dest, StandardCopyOption.REPLACE_EXISTING);
        }
    }

    public String getUrlFor(String filename) {
        if (filename == null || filename.isBlank()) return null;
        String path = filename.replaceAll("^/+", "");
        return "/uploads/" + path;
    }

    /** Charge un fichier depuis S3 ou depuis le disque. */
    public Resource loadAsResource(String filename) throws MalformedURLException {
        if (filename == null || filename.isBlank()) {
            throw new RuntimeException("File not found: " + filename);
        }
        String key = filename.replaceAll("^/+", "");
        if (key.contains("..")) {
            throw new RuntimeException("Invalid path");
        }

        if (useS3()) {
            GetObjectRequest request = GetObjectRequest.builder()
                    .bucket(bucket)
                    .key(key)
                    .build();
            try (ResponseInputStream<GetObjectResponse> stream = s3Client.getObject(request)) {
                GetObjectResponse metadata = stream.response();
                String contentType = metadata.contentType();
                if (contentType == null || contentType.isBlank()) {
                    contentType = guessContentType(key);
                }
                return new StoredFileResource(stream.readAllBytes(), contentType, key);
            } catch (IOException e) {
                throw new RuntimeException("File not found: " + key, e);
            }
        }

        Path root = Paths.get(props.getDir()).toAbsolutePath().normalize();
        Path file = root.resolve(key).normalize();
        if (!file.startsWith(root)) {
            throw new RuntimeException("Invalid path");
        }
        Resource resource = new UrlResource(file.toUri());
        if (resource.exists() && resource.isReadable()) {
            return resource;
        }
        throw new RuntimeException("File not found: " + filename);
    }

    private static String guessContentType(String key) {
        String guessed = java.net.URLConnection.guessContentTypeFromName(key);
        return guessed == null || guessed.isBlank() ? "application/octet-stream" : guessed;
    }
}
