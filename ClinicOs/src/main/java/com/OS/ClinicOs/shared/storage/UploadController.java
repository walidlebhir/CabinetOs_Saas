package com.OS.ClinicOs.shared.storage;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.TimeUnit;

/**
 * Sert les fichiers depuis S3 sous les memes URL que le stockage local.
 * Actif uniquement quand S3_ENABLED=true (en local, WebConfig sert le disque).
 */
@RestController
@ConditionalOnProperty(name = "storage.s3.enabled", havingValue = "true")
public class UploadController {
    private final FileStorageService fileStorageService;

    public UploadController(FileStorageService fileStorageService) {
        this.fileStorageService = fileStorageService;
    }

    @GetMapping("/uploads/**")
    public ResponseEntity<byte[]> serve(HttpServletRequest request) throws IOException {
        String uri = request.getRequestURI();
        int index = uri.indexOf("/uploads/");
        String key = index < 0 ? "" : uri.substring(index + "/uploads/".length());
        key = URLDecoder.decode(key, StandardCharsets.UTF_8);

        Resource resource = fileStorageService.loadAsResource(key);
        String contentType = resource instanceof StoredFileResource stored
                ? stored.getContentType()
                : java.net.URLConnection.guessContentTypeFromName(resource.getFilename());
        if (contentType == null || contentType.isBlank()) {
            contentType = MediaType.APPLICATION_OCTET_STREAM_VALUE;
        }

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .cacheControl(CacheControl.maxAge(1, TimeUnit.HOURS))
                .contentLength(resource.contentLength())
                .body(resource.getContentAsByteArray());
    }
}
