package com.OS.ClinicOs.patient.Services;

import com.OS.ClinicOs.patient.dto.PatientAccountRequest;
import com.OS.ClinicOs.patient.dto.PatientAccountResponse;
import com.OS.ClinicOs.patient.dto.PatientInfoRequest;
import com.OS.ClinicOs.patient.dto.PatientResponse;
import com.OS.ClinicOs.patient.entity.Patient;
import com.OS.ClinicOs.patient.repository.PatientRepository;
import com.OS.ClinicOs.shared.dto.PageResponse;
import com.OS.ClinicOs.shared.email.EmailService;
import com.OS.ClinicOs.shared.exception.exception_per.AccountExisteException;
import com.OS.ClinicOs.shared.exception.exception_per.PersonnelleException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.shared.pagination.PageRequestFactory;
import com.OS.ClinicOs.shared.pagination.PageResponseFactory;
import com.OS.ClinicOs.shared.utils.PasswordGenerator;
import com.OS.ClinicOs.user.entity.Enum.Role;
import com.OS.ClinicOs.user.entity.User;
import com.OS.ClinicOs.user.repository.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.OS.ClinicOs.shared.storage.FileStorageService;

import java.io.IOException;
import java.util.List;
import java.util.Locale;

@Service
public class PatientService {

    private final PatientRepository patientrepository;
    private final UserRepository userrepository;
    private final FileStorageService fileStorageService;
    private final PasswordEncoder passwordEncoder;
    private final PasswordGenerator passwordGenerator;
    private final EmailService emailService;

    public PatientService(
            PatientRepository patientrepository,
            UserRepository userrepository,
            FileStorageService fileStorageService,
            PasswordEncoder passwordEncoder,
            PasswordGenerator passwordGenerator,
            EmailService emailService
    ){
        this.patientrepository = patientrepository ;
        this.userrepository = userrepository ;
        this.fileStorageService = fileStorageService ;
        this.passwordEncoder = passwordEncoder ;
        this.passwordGenerator = passwordGenerator ;
        this.emailService = emailService ;
    }

    // ajouter les infos du patient (premiere configuration du compte)
    @Transactional
    public ResponseEntity<String> AjouterInfoPatient(PatientInfoRequest request , UserDetails user_conect){
        Patient patient = this.getPatientConnecte(user_conect);

        if(patient.getDate_naissance() != null || patient.getSex() != null){
            throw new PersonnelleException("Les informations du patient sont deja ajoutees , utilisez la mise a jour") ;
        }

        this.applyInfo(patient , request);
        this.patientrepository.save(patient) ;

        return ResponseEntity.status(HttpStatus.CREATED).body("informations patient ajoutees avec succes ") ;
    }

    // mettre a jour les infos du patient
    @Transactional
    public ResponseEntity<String> UpdateInfoPatient(PatientInfoRequest request , UserDetails user_conect){
        Patient patient = this.getPatientConnecte(user_conect);

        this.applyInfo(patient , request);
        this.patientrepository.save(patient) ;

        return ResponseEntity.ok("informations patient mises a jour avec succes ") ;
    }

    /**
     * Cree un compte patient (User role PATIENT + entite Patient) pour l'admin cabinet.
     * Un mot de passe aleatoire est genere, encode (BCrypt) puis envoye au patient par email.
     *
     * @param request nom + email obligatoires, autres infos patient optionnelles
     * @return identifiants du compte cree (id patient, email, mot de passe genere)
     */
    @Transactional
    public PatientAccountResponse CreatePatientAccount(PatientAccountRequest request) {
        // Nom obligatoire
        if (request.nom() == null || request.nom().isBlank()) {
            throw new PersonnelleException("Le nom du patient est obligatoire.");
        }

        // Email obligatoire et bien forme
        String email = request.email() == null ? "" : request.email().trim().toLowerCase(Locale.ROOT);
        if (!email.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) {
            throw new PersonnelleException("Adresse email invalide.");
        }

        // Un seul compte par email
        if (this.userrepository.findByEmailAndDeletedAtIsNull(email) != null) {
            throw new AccountExisteException("Un compte avec cet email existe deja : " + email);
        }

        // Mot de passe aleatoire (12 caracteres) envoye par email
        String generatedPassword = this.passwordGenerator.generateRandomPassword();

        User newUser = User.builder()
                .name(request.nom().trim())
                .email(email)
                .password(this.passwordEncoder.encode(generatedPassword))
                .role(Role.PATIENT)
                .build();
        User savedUser = this.userrepository.save(newUser);

        Patient patient = Patient.builder()
                .date_naissance(request.date_naissance())
                .sex(request.sex())
                .groupe_sanguin(request.groupe_sanguin())
                .allergie(request.allergie())
                .antecedents(request.antecedents())
                .adresse(request.adresse())
                .ville(request.ville())
                .user(savedUser)
                .build();
        Patient savedPatient = this.patientrepository.save(patient);

        // Envoi des identifiants au patient par email
        this.emailService.sendPatientAccountCreatedEmail(
                savedUser.getEmail(),
                savedUser.getName(),
                savedUser.getEmail(),
                generatedPassword
        );

        return new PatientAccountResponse(
                savedPatient.getId(),
                savedUser.getEmail(),
                generatedPassword
        );
    }



    /**
     * @tool methode
     * consulter le profil patient

     */
    public PatientResponse getInfoPatient(UserDetails user_conect){
        Patient patient = this.getPatientConnecte(user_conect);

        return this.mapToResponse(patient);
    }

    /**
     * Recherche des patients par nom ou email, pour la prise de rendez-vous
     * par la secretaire. Retourne au maximum 20 resultats (terme >= 2 lettres).
     *
     * @param recherche terme de recherche (nom ou email du patient)
     * @return liste des patients correspondants
     */
    public List<PatientResponse> rechercherPatients(String recherche) {
        String terme = recherche == null ? "" : recherche.trim();
        if (terme.length() < 2) {
            return List.of();
        }
        return this.patientrepository
                .rechercherParNomOuEmail(terme, PageRequest.of(0, 20))
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    /** Variante paginee de la recherche patients (page en base 0). */
    public PageResponse<PatientResponse> rechercherPatientsPage(String recherche, int page, int size) {
        String terme = recherche == null ? "" : recherche.trim();
        if (terme.length() < 2) {
            return PageResponseFactory.empty(page, size);
        }
        return PageResponse.of(this.patientrepository
                        .searchParNomOuEmailPage(terme, PageRequestFactory.of(page, size)))
                .map(this::mapToResponse);
    }

    /**
     * Convertit une entite Patient en DTO PatientResponse.
     *
     * @param patient entite patient a convertir
     * @return DTO PatientResponse
     */
    private PatientResponse mapToResponse(Patient patient) {
        User user = patient.getUser();
        return new PatientResponse(
                patient.getId(),
                user != null ? user.getName() : null,
                user != null ? user.getEmail() : null,
                patient.getDate_naissance(),
                patient.getSex(),
                patient.getGroupe_sanguin(),
                patient.getAllergie(),
                patient.getAntecedents(),
                patient.getAdresse(),
                patient.getVille(),
                patient.getPhotoUrl()
        );
    }

    private Patient getPatientConnecte(UserDetails user_conect){
        User user = this.userrepository.findByEmailAndDeletedAtIsNull(user_conect.getUsername()) ;
        if(user == null){
            throw new RessourceNotFoundException("user n'existe pas ") ;
        }

        return this.patientrepository.findByUser_EmailAndDeletedAtIsNull(user.getEmail())
                .orElseThrow(() -> new RessourceNotFoundException("patient n'existe pas pour ce compte ")) ;
    }

    @Transactional
    public PatientResponse uploadPhoto(UserDetails user_conect, MultipartFile file) throws IOException {
        Patient patient = this.getPatientConnecte(user_conect);

        String filename = this.fileStorageService.storeProfilePhoto(file);
        String url = this.fileStorageService.getUrlFor(filename);
        patient.setPhotoUrl(url);
        this.patientrepository.save(patient);

        return this.getInfoPatient(user_conect);
    }

    @Transactional
    public PatientResponse deletePhoto(UserDetails user_conect) {
        Patient patient = this.getPatientConnecte(user_conect);
        patient.setPhotoUrl(null);
        this.patientrepository.save(patient);

        return this.getInfoPatient(user_conect);
    }

    private void applyInfo(Patient patient , PatientInfoRequest request){
        patient.setDate_naissance(request.date_naissance());
        patient.setSex(request.sex());
        patient.setGroupe_sanguin(request.groupe_sanguin());
        patient.setAllergie(request.allergie());
        patient.setAntecedents(request.antecedents());
        patient.setAdresse(request.adresse());
        patient.setVille(request.ville());
    }
}
