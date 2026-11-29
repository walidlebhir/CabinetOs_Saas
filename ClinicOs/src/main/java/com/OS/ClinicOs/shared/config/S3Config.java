package com.OS.ClinicOs.shared.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;

/** Client S3 active uniquement dans ECS (S3_ENABLED=true). */
@Configuration
@ConditionalOnProperty(name = "storage.s3.enabled", havingValue = "true")
public class S3Config {

    @Bean
    public S3Client s3Client(@Value("${storage.s3.region:eu-west-3}") String region) {
        return S3Client.builder()
                .region(Region.of(region))
                // Le role IAM de la tache ECS fournit les identifiants temporaires.
                .credentialsProvider(software.amazon.awssdk.auth.credentials.DefaultCredentialsProvider.create())
                .build();
    }
}
