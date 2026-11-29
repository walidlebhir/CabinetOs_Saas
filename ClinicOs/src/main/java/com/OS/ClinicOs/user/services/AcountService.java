package com.OS.ClinicOs.user.services;

import com.OS.ClinicOs.audit.Infra.Entity.Enum.Action;
import com.OS.ClinicOs.audit.annotation.Audit;
import com.OS.ClinicOs.shared.exception.exception_per.PersonnelleException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.dto.ChangePasswordRequest;
import com.OS.ClinicOs.user.entity.User;
import com.OS.ClinicOs.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class AcountService {

    private final UserRepository userrepository;
    private final PasswordEncoder passwordencoder;

    public AcountService(UserRepository userrepository, PasswordEncoder passwordencoder) {
        this.userrepository = userrepository;
        this.passwordencoder = passwordencoder;
    }

    @Transactional
    @Audit(operation = Action.UPDATE, description = "Desactiver un compte utilisateur")
    public ResponseEntity<String> deactivateAccount(UUID userId) {
        User user = this.userrepository.findById(userId)
                .orElseThrow(() -> new RessourceNotFoundException("Utilisateur non trouve avec id: " + userId));

        if (!Boolean.TRUE.equals(user.getIsActive())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Le compte est deja desactive.");
        }

        user.setIsActive(false);
        this.userrepository.save(user);

        return ResponseEntity.ok("Compte desactive avec succes.");
    }

    @Transactional
    @Audit(operation = Action.UPDATE, description = "Activer un compte utilisateur")
    public ResponseEntity<String> activateAccount(UUID userId) {
        User user = this.userrepository.findById(userId)
                .orElseThrow(() -> new RessourceNotFoundException("Utilisateur non trouve avec id: " + userId));

        if (Boolean.TRUE.equals(user.getIsActive())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Le compte est deja actif.");
        }

        user.setIsActive(true);
        this.userrepository.save(user);

        return ResponseEntity.ok("Compte active avec succes.");
    }

    // une admin medecin peut cre pleusieur acount

    @Transactional
    @Audit(operation = Action.UPDATE, description = "Changement du mot de passe utilisateur")
    public ResponseEntity<String> changePassword(String email, ChangePasswordRequest request) {
        User user = this.userrepository.findByEmailAndDeletedAtIsNull(email);
        if (user == null) {
            throw new RessourceNotFoundException("Utilisateur non trouve avec email: " + email);
        }

        if (request.currentPassword() == null || request.newPassword() == null) {
            throw new PersonnelleException("Le mot de passe actuel et le nouveau mot de passe sont obligatoires.");
        }

        if (!this.passwordencoder.matches(request.currentPassword(), user.getPassword())) {
            throw new PersonnelleException("Le mot de passe actuel est incorrect.");
        }

        if (request.newPassword().length() < 6) {
            throw new PersonnelleException("Le nouveau mot de passe doit contenir au moins 6 caracteres.");
        }

        if (request.newPassword().equals(request.currentPassword())) {
            throw new PersonnelleException("Le nouveau mot de passe doit etre different de l'ancien.");
        }

        user.setPassword(this.passwordencoder.encode(request.newPassword()));
        this.userrepository.save(user);

        return ResponseEntity.ok("Mot de passe modifie avec succes.");
    }

}
