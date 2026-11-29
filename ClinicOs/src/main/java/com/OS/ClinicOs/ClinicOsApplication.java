package com.OS.ClinicOs;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import com.OS.ClinicOs.shared.config.FileStorageProperties;

@SpringBootApplication
@EnableConfigurationProperties(FileStorageProperties.class)
public class ClinicOsApplication {

	public static void main(String[] args) {

		SpringApplication.run(ClinicOsApplication.class, args);
	}


}