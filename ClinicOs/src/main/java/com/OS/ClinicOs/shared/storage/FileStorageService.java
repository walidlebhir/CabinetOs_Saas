package com.OS.ClinicOs.shared.storage;

import com.OS.ClinicOs.shared.config.FileStorageProperties;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.*;
import java.util.Objects;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class FileStorageService {
    private final FileStorageProperties props;

    @PostConstruct
    public void init() {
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
        Path root = Paths.get(props.getDir()).toAbsolutePath().normalize();
        Path dest = root.resolve(filename).normalize();
        Files.createDirectories(dest.getParent());
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, dest, StandardCopyOption.REPLACE_EXISTING);
        }
        return filename;
    }

    public String getUrlFor(String filename) {
        if (filename == null || filename.isBlank()) return null;
        String path = filename.replaceAll("^/+", "");
        return "/uploads/" + path;
    }

    public Resource loadAsResource(String filename) throws MalformedURLException {
        Path root = Paths.get(props.getDir()).toAbsolutePath().normalize();
        Path file = root.resolve(filename).normalize();
        if (!file.startsWith(root)) {
            throw new RuntimeException("Invalid path");
        }
        Resource resource = new UrlResource(file.toUri());
        if (resource.exists() && resource.isReadable()) {
            return resource;
        }
        throw new RuntimeException("File not found: " + filename);
    }
}
