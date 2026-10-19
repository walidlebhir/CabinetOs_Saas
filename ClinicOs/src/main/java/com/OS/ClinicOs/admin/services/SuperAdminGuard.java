package com.OS.ClinicOs.admin.services;

import com.OS.ClinicOs.shared.exception.exception_per.AccesInterditException;
import com.OS.ClinicOs.user.Entity.User;
import com.OS.ClinicOs.user.Entity.Enum.Role;
import com.OS.ClinicOs.user.Repository.UserRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

@Component
public class SuperAdminGuard {

    private final UserRepository userRepository;

    public SuperAdminGuard(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public void verifier(UserDetails userConnecte) {
        if (userConnecte == null) {
            throw new AccesInterditException("acces non autorise : authentification requise ");
        }

        User user = this.userRepository.findByEmailAndDeletedAtIsNull(userConnecte.getUsername()) ;

        if(user == null || user.getRole() != Role.SUPER_ADMIN){
            throw new AccesInterditException("acces reserve a l'administrateur de la plateforme ") ;
        }
    }
}
