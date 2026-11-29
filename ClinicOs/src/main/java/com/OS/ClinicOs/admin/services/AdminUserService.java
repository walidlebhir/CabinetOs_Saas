package com.OS.ClinicOs.admin.services;

import com.OS.ClinicOs.admin.dto.AdminUserResponse;
import com.OS.ClinicOs.admin.dto.AdminUsersStatsResponse;
import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.cabinet.repository.CabinetRepository;
import com.OS.ClinicOs.shared.dto.PageResponse;
import com.OS.ClinicOs.user.entity.User;
import com.OS.ClinicOs.user.entity.Enum.Role;
import com.OS.ClinicOs.user.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;


@Service
public class AdminUserService {

    /**
     * Garde-fou serveur : un client ne doit pas pouvoir demander la table
     * entiere en un seul appel. La valeur reste imposee ici, le controller
     * n'ayant qu'a relayer la demande.
     */
    public static final int TAILLE_PAGE_MAX = 100 ;

    private final UserRepository userRepository;
    private final CabinetRepository cabinetRepository;
    private final SuperAdminGuard superAdminGuard;

    public AdminUserService(
            UserRepository userRepository,
            CabinetRepository cabinetRepository,
            SuperAdminGuard superAdminGuard
    ){
        this.userRepository = userRepository;
        this.cabinetRepository = cabinetRepository;
        this.superAdminGuard = superAdminGuard;
    }

    // lister tous les comptes de la plateforme :
    @Transactional(readOnly = true)
    public PageResponse<AdminUserResponse> getTousLesUsers(
            Role role ,
            Boolean actif ,
            String recherche ,
            int page ,
            int size ,
            UserDetails userConnecte
    ){
        this.superAdminGuard.verifier(userConnecte) ;

        int pageSure = Math.max(page , 0) ;
        int tailleSure = Math.min(Math.max(size , 1) , TAILLE_PAGE_MAX) ;

        Page<User> users = this.userRepository.searchForAdmin(
                role ,
                actif ,
                this.normaliser(recherche) ,
                PageRequest.of(pageSure , tailleSure)
        ) ;

        // un seul chargement des cabinets pour rattacher les admins et secretaires a leur cabinet :
        Map<String , String> cabinetParAdminEmail = this.cabinetRepository.findAll()
                .stream()
                .filter(cabinet -> cabinet.getAdmin() != null && cabinet.getAdmin().getEmail() != null)
                .collect(Collectors.toMap(
                        cabinet -> cabinet.getAdmin().getEmail() ,
                        Cabinet::getNom ,
                        (premier , suivant) -> premier
                )) ;

        return PageResponse.of(users).map(user -> this.toResponse(user , cabinetParAdminEmail)) ;
    }

    // repartition des comptes par role et par etat :
    @Transactional(readOnly = true)
    public AdminUsersStatsResponse getUsersStats(UserDetails userConnecte){
        this.superAdminGuard.verifier(userConnecte) ;

        List<AdminUsersStatsResponse.RoleCount> parRole = Arrays.stream(Role.values())
                .map(role -> new AdminUsersStatsResponse.RoleCount(role , this.userRepository.countByRole(role)))
                .filter(count -> count.nombre() > 0)
                .sorted(Comparator.comparingLong(AdminUsersStatsResponse.RoleCount::nombre).reversed())
                .toList() ;

        return new AdminUsersStatsResponse(
                this.userRepository.count() ,
                this.userRepository.countByIsActiveTrue() ,
                this.userRepository.countByIsActiveFalse() ,
                parRole
        ) ;
    }

    private AdminUserResponse toResponse(User user , Map<String , String> cabinetParAdminEmail){
        String cabinetNom = null ;
        String profilType = null ;
        var profilId = user.getMedecin() != null ? user.getMedecin().getId() : null ;

        if(user.getMedecin() != null){
            profilType = "MEDECIN" ;
            if(user.getMedecin().getCabinet() != null){
                cabinetNom = user.getMedecin().getCabinet().getNom() ;
            }
        } else if(user.getPatient() != null){
            profilType = "PATIENT" ;
            profilId = user.getPatient().getId() ;
        } else if(user.getRole() == Role.ADMIN && user.getEmail() != null){
            cabinetNom = cabinetParAdminEmail.get(user.getEmail()) ;
        }

        return new AdminUserResponse(
                user.getId() ,
                user.getName() ,
                user.getEmail() ,
                user.getRole() ,
                user.getIsActive() ,
                profilId ,
                profilType ,
                cabinetNom ,
                user.getCreatedAt()
        ) ;
    }

    // un filtre vide ne doit pas restreindre la requete :
    private String normaliser(String valeur){
        if(valeur == null){
            return null ;
        }
        String taillee = valeur.trim() ;
        return taillee.isEmpty() ? null : taillee ;
    }
}
