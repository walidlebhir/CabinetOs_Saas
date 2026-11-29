package com.OS.ClinicOs.cabinet.service;

import com.OS.ClinicOs.cabinet.dto.CabinetRequestDto;
import com.OS.ClinicOs.cabinet.dto.CabinetResponse;
import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.cabinet.entity.Enum.Status;
import com.OS.ClinicOs.cabinet.repository.CabinetRepository;
import com.OS.ClinicOs.medecin.repository.MedecinRepository;
import com.OS.ClinicOs.shared.dto.PageResponse;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.shared.pagination.PageResponseFactory;
import com.OS.ClinicOs.user.entity.User;
import com.OS.ClinicOs.user.repository.UserRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class CabinetConfigService {

    private final CabinetRepository cabinetRepository ;
    private final MedecinRepository medecinrepository ;
    private final UserRepository userrepository ;


    public CabinetConfigService(
            CabinetRepository cabinetrepository ,
            MedecinRepository medecinrepository ,
            UserRepository userrepository
    ){
        this.cabinetRepository = cabinetrepository ;
        this.medecinrepository = medecinrepository ;
        this.userrepository = userrepository ;
    }

    // creer un nouveau cabinet pour l'admin connecte
    @Transactional
    @CacheEvict(cacheNames = "cabinets", allEntries = true)
    public ResponseEntity<String> CreateNewCabinet(CabinetRequestDto datacabinet , UserDetails user_concted ){

        User user = this.getUserConnecte(user_concted);

        Cabinet new_cabinet = Cabinet.builder()
                .nom(datacabinet.nom())
                .ville(datacabinet.ville())
                .status(datacabinet.status())
                .localisation(datacabinet.localisation())
                .specialite(datacabinet.specialite())
                .latitude(datacabinet.latitude())
                .longitude(datacabinet.longitude())
                .admin(user)
                .build();

        if(user.getMedecin() != null && user.getMedecin().getCabinet() == null){
            var medecin = this.medecinrepository.findById(user.getMedecin().getId())
                    .orElse(null);
            if(medecin != null){
                medecin.setCabinet(new_cabinet);
            }
        }

        this.cabinetRepository.save(new_cabinet) ;

        return ResponseEntity.status(HttpStatus.CREATED).body("cabinet cree avec succes ") ;
    }

    // lister les cabinets accessibles au compte connecte :
    // ceux qu'il administre + celui rattache a son profil medecin
    @Transactional(readOnly = true)
    public List<CabinetResponse> getMesCabinets(UserDetails user_conected){
        User user = this.getUserConnecte(user_conected);

        List<Cabinet> cabinets = new ArrayList<>(this.cabinetRepository.findByAdmin_Email(user.getEmail()));

        if(user.getMedecin() != null && user.getMedecin().getCabinet() != null){
            Cabinet rattache = user.getMedecin().getCabinet();
            boolean dejaPresent = cabinets.stream().anyMatch(c -> c.getId().equals(rattache.getId()));
            if(!dejaPresent){
                cabinets.add(rattache);
            }
        }

        return cabinets.stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<CabinetResponse> getMesCabinetsPage(
            UserDetails user_conected, int page, int size) {
        return PageResponseFactory.fromList(getMesCabinets(user_conected), page, size);
    }

    // consulter un cabinet par son id
    @Transactional(readOnly = true)
    @Cacheable(cacheNames = "cabinets", key = "#cabinetId + ':' + #user_conected.username")
    public CabinetResponse getCabinet(UUID cabinetId , UserDetails user_conected){
        Cabinet cabinet = this.getOwnedCabinet(cabinetId , user_conected);
        return this.toResponse(cabinet);
    }

    // mettre a jour la configuration d'un cabinet
    @Transactional
    @CacheEvict(cacheNames = "cabinets", allEntries = true)
    public ResponseEntity<String> UpdateCabinet(UUID cabinetId , CabinetRequestDto datacabinet , UserDetails user_concted){
        Cabinet cabinet = this.getOwnedCabinet(cabinetId , user_concted);

        cabinet.setNom(datacabinet.nom());
        cabinet.setSpecialite(datacabinet.specialite());
        cabinet.setVille(datacabinet.ville());
        cabinet.setLocalisation(datacabinet.localisation());
        cabinet.setStatus(datacabinet.status());
        cabinet.setLatitude(datacabinet.latitude());
        cabinet.setLongitude(datacabinet.longitude());

        this.cabinetRepository.save(cabinet);

        return ResponseEntity.ok("configuration du cabinet mise a jour avec succes ") ;
    }

    // activer un cabinet
    @Transactional
    @CacheEvict(cacheNames = "cabinets", allEntries = true)
    public ResponseEntity<String> ActiverCabinet(UUID cabinetId , UserDetails user_conect){
        return this.changerStatus(cabinetId , Status.ACTIF , "cabinet active avec succes " , user_conect);
    }

    // desactiver un cabinet
    @Transactional
    @CacheEvict(cacheNames = "cabinets", allEntries = true)
    public ResponseEntity<String> DesactiverCabinet(UUID cabinetId , UserDetails user_conect){
        return this.changerStatus(cabinetId , Status.INACTIF , "cabinet desactive avec succes " , user_conect);
    }

    private ResponseEntity<String> changerStatus(UUID cabinetId , Status status , String message , UserDetails user_conect){
        Cabinet cabinet = this.getOwnedCabinet(cabinetId , user_conect);
        cabinet.setStatus(status);
        this.cabinetRepository.save(cabinet);
        return ResponseEntity.ok(message) ;
    }

    private User getUserConnecte(UserDetails user_conected){
        User user = this.userrepository.findByEmailAndDeletedAtIsNull(user_conected.getUsername()) ;
        if(user == null){
            throw new RessourceNotFoundException("user n'existe pas ") ;
        }
        return user ;
    }

    private Cabinet getOwnedCabinet(UUID cabinetId , UserDetails user_conected){
        Cabinet cabinet = this.cabinetRepository.findById(cabinetId)
                .orElseThrow(() -> new RessourceNotFoundException("cabinet n'existe pas ")) ;

        if(cabinet.getAdmin() == null || !cabinet.getAdmin().getEmail().equals(user_conected.getUsername())){
            throw new RessourceNotFoundException("cabinet n'existe pas pour ce compte ") ;
        }
        return cabinet ;
    }

    private CabinetResponse toResponse(Cabinet cabinet){
        return new CabinetResponse(
                cabinet.getId() ,
                cabinet.getNom() ,
                cabinet.getSpecialite() ,
                cabinet.getVille() ,
                cabinet.getLocalisation() ,
                cabinet.getStatus() ,
                cabinet.getLatitude() ,
                cabinet.getLongitude()
        );
    }
}
