package com.OS.ClinicOs.shared.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Getter
@Setter
@ConfigurationProperties(prefix = "app.upload")
public class FileStorageProperties {
    private String dir = "uploads";
    private String baseUrl = "http://localhost:8081";
}
