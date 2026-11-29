package com.OS.ClinicOs.authentification.repository;

import com.OS.ClinicOs.authentification.entity.Refresh_Token;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public interface RefreshTokenRepository extends JpaRepository<Refresh_Token, UUID> {

    List<Refresh_Token> findByRevokedFalseAndDateExpirationAfter(LocalDateTime now);
}
