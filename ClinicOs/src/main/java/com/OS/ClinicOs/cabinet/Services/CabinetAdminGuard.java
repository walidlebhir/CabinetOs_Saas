package com.OS.ClinicOs.cabinet.Services;

import com.OS.ClinicOs.cabinet.Entity.Cabinet;
import com.OS.ClinicOs.cabinet.Repository.CabinetRepository;
import com.OS.ClinicOs.shared.exception.exception_per.AccesInterditException;
import com.OS.ClinicOs.user.Entity.User;
import com.OS.ClinicOs.user.Entity.Enum.Role;
import com.OS.ClinicOs.user.Repository.UserRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import java.util.UUID;

/**
 * Verifie qu'un compte ADMIN n'accede qu'a son propre cabinet.
 *
 * Le cabinet courant est choisi par le client et stocke cote navigateur, donc
 * l'identifiant envoye n'est pas une preuve d'autorisation : il faut le
 * confronter a la base. Sans ce garde, un admin pourrait lire le personnel
 * d'un autre cabinet en forcant l'identifiant dans l'URL.
 */
@Component
public class CabinetAdminGuard {

    private final UserRepository userRepository;
    private final CabinetRepository cabinetRepository;

    public CabinetAdminGuard(UserRepository userRepository, CabinetRepository cabinetRepository) {
        this.userRepository = userRepository;
        this.cabinetRepository = cabinetRepository;
    }

    /**
     * @return le cabinet autorise, afin d'eviter au service de le recharger.
     */
    public Cabinet verifier(UserDetails userConnecte, UUID cabinetId) {
        if (userConnecte == null) {
            throw new AccesInterditException("acces non autorise : authentification requise ");
        }

        User user = this.userRepository.findByEmailAndDeletedAtIsNull(userConnecte.getUsername());

        if (user == null) {
            throw new AccesInterditException("acces non autorise : compte introuvable ");
        }

        Cabinet cabinet = this.cabinetRepository.findById(cabinetId)
                .orElseThrow(() -> new AccesInterditException("cabinet introuvable "));

        // Le super administrateur plateforme a un acces transversal par nature.
        if (user.getRole() == Role.SUPER_ADMIN) {
            return cabinet;
        }

        boolean estAdminDuCabinet = user.getRole() == Role.ADMIN
                && cabinet.getAdmin() != null
                && cabinet.getAdmin().getId().equals(user.getId());

        if (!estAdminDuCabinet) {
            throw new AccesInterditException("acces reserve a l'administrateur de ce cabinet ");
        }

        return cabinet;
    }
}
