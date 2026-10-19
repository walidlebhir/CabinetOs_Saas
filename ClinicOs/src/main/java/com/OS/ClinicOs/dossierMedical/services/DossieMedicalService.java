package com.OS.ClinicOs.dossierMedical.services;


import com.OS.ClinicOs.audit.Infra.Entity.Enum.Action;
import com.OS.ClinicOs.audit.annotation.Audit;
import com.OS.ClinicOs.cabinet.Entity.Cabinet;
import com.OS.ClinicOs.cabinet.Repository.CabinetRepository;
import com.OS.ClinicOs.dossierMedical.Dto.DossieMedicaleRequest;
import com.OS.ClinicOs.dossierMedical.Dto.DossieMedicaleResponse;
import com.OS.ClinicOs.dossierMedical.Dto.DossieMedicaleUpdateRequest;
import com.OS.ClinicOs.dossierMedical.Entity.Dossier_medical;
import com.OS.ClinicOs.dossierMedical.Repository.DossiermedicalRepository;
import com.OS.ClinicOs.medecin.Entity.Medecin;
import com.OS.ClinicOs.medecin.Repository.MedecinRepository;
import com.OS.ClinicOs.notification.Entity.Enum.TypeNotification;
import com.OS.ClinicOs.notification.services.NotificationService;
import com.OS.ClinicOs.patient.Entity.Patient;
import com.OS.ClinicOs.renezvous.Entity.Rendezvous;
import com.OS.ClinicOs.renezvous.Repository.RendezvousRepository;
import com.OS.ClinicOs.secretaire.Repository.SecretaireRepository;
import com.OS.ClinicOs.shared.email.EmailService;
import com.OS.ClinicOs.shared.exception.exception_per.DatabaseConnexionException;
import com.OS.ClinicOs.shared.exception.exception_per.PersonnelleException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.user.Entity.Enum.Role;
import com.OS.ClinicOs.user.Entity.User;
import com.OS.ClinicOs.user.Repository.UserRepository;
import org.springdoc.core.service.GenericResponseService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
public class DossieMedicalService {


    private final UserRepository userrepository ;
    private final DossiermedicalRepository dossiermedicalerepository  ;
    private  final MedecinRepository medecinRepository ;
    private final RendezvousRepository rendezvousrepository ;
    private final CabinetRepository cabinetRepository ;
    private final SecretaireRepository secretaireRepository ;
    private final GenericResponseService responseBuilder;
    private final EmailService emailService;
    private final NotificationService notificationService;

    public DossieMedicalService(
            UserRepository userrepository ,
            DossiermedicalRepository dossiermedicalerepository ,
            MedecinRepository medecinrepository ,
            RendezvousRepository rendezvousrepository,
            CabinetRepository cabinetRepository,
            SecretaireRepository secretaireRepository,
            GenericResponseService responseBuilder,
            EmailService emailService,
            NotificationService notificationService
    ){
        this.medecinRepository = medecinrepository ;
        this.dossiermedicalerepository = dossiermedicalerepository ;
        this.userrepository = userrepository ;
        this.rendezvousrepository = rendezvousrepository ;
        this.cabinetRepository = cabinetRepository ;
        this.secretaireRepository = secretaireRepository ;
        this.responseBuilder = responseBuilder;
        this.emailService = emailService;
        this.notificationService = notificationService;
    }


    // create dossie medicale
    @Transactional
    public ResponseEntity<String> CreateNewMedicaldocs(String user_name_connect , DossieMedicaleRequest request_data ){

        try{
            // charche sur medecin conecter
            User user = this.userrepository.findByEmail(user_name_connect) ;
            if(user == null){
                throw new UsernameNotFoundException("this acount not found ") ;

            }
            Medecin medecin = user.getMedecin() ;
            // chercher sur patient :
            User user_patient = this.userrepository.findByEmail(request_data.email_patient()) ;
            if(user_patient == null){
                throw  new UsernameNotFoundException("this acount patient not exsite ") ;
            }

            Patient patientObject = user_patient.getPatient() ;

            // get rendezvous :
            Rendezvous rend = this.rendezvousrepository.findById(request_data.id_rendezvous()).orElseThrow(
                    ()-> new RessourceNotFoundException("rendez vous dont existe ")
            );

            Dossier_medical dossieMedecale = Dossier_medical.builder()
                    .diagnostic(request_data.diagnostique())
                    .observation(request_data.observation())
                    .traitement(request_data.traitement())
                    .date_consultation(request_data.date_consultation())
                    .medecin(medecin)
                    .patient(patientObject)
                    .rendezvous(rend)
                    .build();

            this.dossiermedicalerepository.save(dossieMedecale) ;

            // envoie email professionnel vers le patient pour confirmer la creation de son dossier medical
            String patientName = user_patient.getName() != null ? user_patient.getName() : "Patient";
            String patientEmail = request_data.email_patient();
            String dateConsultation = dossieMedecale.getDate_consultation() != null
                    ? dossieMedecale.getDate_consultation().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"))
                    : "Non renseignee";

            Cabinet cabinet = medecin.getCabinet();
            String cabinetName = (cabinet != null && cabinet.getNom() != null) ? cabinet.getNom() : "le cabinet";
            String cabinetSpecialite = (cabinet != null && cabinet.getSpecialite() != null) ? cabinet.getSpecialite() : (medecin.getSpecialite() != null ? medecin.getSpecialite() : "Medicale");
            String cabinetVille = (cabinet != null && cabinet.getVille() != null) ? cabinet.getVille() : null;
            String medecinName = (medecin.getPrenom() != null ? medecin.getPrenom() + " " : "") + (medecin.getNom() != null ? medecin.getNom() : "Dr");
            String medecinSpecialite = medecin.getSpecialite() != null ? medecin.getSpecialite() : "Medicale";

            this.emailService.sendMedicalRecordCreatedEmail(
                    medecin.getCabinet(),
                    patientEmail,
                    patientName,
                    dateConsultation,
                    cabinetName,
                    cabinetSpecialite,
                    cabinetVille,
                    medecinName,
                    medecinSpecialite
            );

            User adminCabinet = medecin.getCabinet() != null
                    ? medecin.getCabinet().getAdmin()
                    : null;
            if (adminCabinet != null) {
                notificationService.createForRecipient(
                        adminCabinet,
                        medecin.getCabinet(),
                        TypeNotification.ACTIVITE_MEDECIN,
                        "Nouveau dossier medical" ,
                        "Le " + medecinName + " a cree un dossier medical pour " + patientName + "."
                );
            }

            return  ResponseEntity.status(HttpStatus.CREATED).body("dossie created with succes ");

        }catch(DatabaseConnexionException e ){
            throw  new DatabaseConnexionException("data base erreur ") ;
        }
    }


    // fonctionaalite  pour traitement des dossie medicale


    // =====================================================================
    // Liste des dossiers medicaux du medecin connecte
    // =====================================================================

    @Audit(operation = Action.READ, description = "Listing des dossiers medicaux d'un medecin")
    public List<DossieMedicaleResponse> getDossiersParMedecin(Medecin medecin) {
        return mapToListe(dossiermedicalerepository.findAllByMedecin(medecin));
    }

    // =====================================================================
    // Dossier medical lie a un rendez-vous
    // =====================================================================

    @Audit(operation = Action.READ, description = "Recuperation du dossier medical lie a un rendezvous")
    public DossieMedicaleResponse getDossierParRendezvous(UUID rendezvousId) {
        Dossier_medical dossier = dossiermedicalerepository.findByRendezvous_Id(rendezvousId)
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Aucun dossier medical lie au rendezvous : " + rendezvousId
                ));
        return mapToResponse(dossier);
    }

    // =====================================================================
    // Liste des dossiers medicaux du cabinet (admin connecte)
    // =====================================================================

    @Audit(operation = Action.READ, description = "Listing des dossiers medicaux du cabinet par l'admin")
    public List<DossieMedicaleResponse> getDossiersDuCabinetParAdmin(User adminUser, UUID cabinetId) {
        Cabinet cabinet = getCabinet(adminUser, cabinetId);
        return mapToListe(dossiermedicalerepository.findAllByMedecin_Cabinet_Id(cabinet.getId()));
    }

    // =====================================================================
    // Liste des dossiers medicaux du cabinet (secretaire connectee)
    // =====================================================================

    @Audit(operation = Action.READ, description = "Listing des dossiers medicaux du cabinet par la secretaire")
    public List<DossieMedicaleResponse> getDossiersDuCabinetParSecretaire(User secretaireUser) {
        Cabinet cabinet = secretaireRepository.findByUser_Email(secretaireUser.getEmail())
                .map(sc -> sc.getCabinet())
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Aucun cabinet associe a ce compte secretaire "
                ));
        return mapToListe(dossiermedicalerepository.findAllByMedecin_Cabinet_Id(cabinet.getId()));
    }

    // =====================================================================
    // Liste des dossiers medicaux d'un cabinet (via id du cabinet)
    // =====================================================================

    public List<DossieMedicaleResponse> getDossiersParCabinet(UUID cabinetId) {
        return mapToListe(dossiermedicalerepository.findAllByMedecin_Cabinet_Id(cabinetId));
    }

    // =====================================================================
    // Modification d'un dossier medical
    // =====================================================================

    @Transactional
    @Audit(operation = Action.UPDATE, description = "Modification d'un dossier medical")
    public DossieMedicaleResponse modifierDossierMedical(User acteur, UUID id, DossieMedicaleUpdateRequest request) {
        Dossier_medical dossier = dossiermedicalerepository.findById(id)
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Dossier medical introuvable avec l'id : " + id
                ));

        verifierAccesDossier(acteur, dossier);

        if (request.diagnostic() != null) {
            dossier.setDiagnostic(request.diagnostic());
        }
        if (request.observation() != null) {
            dossier.setObservation(request.observation());
        }
        if (request.traitement() != null) {
            dossier.setTraitement(request.traitement());
        }
        if (request.date_consultation() != null) {
            dossier.setDate_consultation(request.date_consultation());
        }

        return mapToResponse(dossiermedicalerepository.save(dossier));
    }

    public User findUserByEmail(String email) {
        return userrepository.findByEmailAndDeletedAtIsNull(email);
    }

    // =====================================================================
    // Verification d'acces au dossier selon le role de l'acteur
    // =====================================================================

    private void verifierAccesDossier(User acteur, Dossier_medical dossier) {
        if (acteur == null) {
            throw new PersonnelleException("Aucun utilisateur authentifie ");
        }

        if (Role.ADMIN.equals(acteur.getRole())) {
            if (dossier.getMedecin() == null || dossier.getMedecin().getCabinet() == null) {
                throw new PersonnelleException("Ce dossier n'a pas de medecin associe ");
            }
            Cabinet cabinet = cabinetRepository.findById(dossier.getMedecin().getCabinet().getId())
                    .orElseThrow(() -> new RessourceNotFoundException("Cabinet introuvable"));
            if (cabinet.getAdmin() == null
                    || !cabinet.getAdmin().getId().equals(acteur.getId())) {
                throw new PersonnelleException("Ce dossier ne fait pas partie de votre cabinet ");
            }
            return;
        }

        if (Role.MEDECIN.equals(acteur.getRole())) {
            Medecin medecin = acteur.getMedecin();
            if (medecin == null || dossier.getMedecin() == null
                    || !medecin.getId().equals(dossier.getMedecin().getId())) {
                throw new PersonnelleException("Ce dossier ne vous appartient pas ");
            }
            return;
        }

        if (Role.SECRETAIRE.equals(acteur.getRole())) {
            Cabinet cabinetSecretaire = secretaireRepository.findByUser_Email(acteur.getEmail())
                    .map(sc -> sc.getCabinet())
                    .orElseThrow(() -> new RessourceNotFoundException(
                            "Aucun cabinet associe a ce compte secretaire "
                    ));
            if (dossier.getMedecin() == null || dossier.getMedecin().getCabinet() == null) {
                throw new PersonnelleException("Ce dossier n'a pas de medecin associe ");
            }
            Cabinet cabinetMedecin = cabinetRepository
                    .findById(dossier.getMedecin().getCabinet().getId())
                    .orElseThrow(() -> new RessourceNotFoundException("Cabinet introuvable"));
            if (!cabinetSecretaire.getId().equals(cabinetMedecin.getId())) {
                throw new PersonnelleException("Ce dossier ne fait pas partie de votre cabinet ");
            }
            return;
        }

        throw new PersonnelleException("Action non autorisee sur ce dossier ");
    }

    private Cabinet getCabinet(User adminUser, UUID cabinetId) {
        Cabinet cabinet = cabinetRepository.findById(cabinetId)
                .orElseThrow(() -> new RessourceNotFoundException(
                        "Cabinet introuvable avec l'id : " + cabinetId
                ));
        if (cabinet.getAdmin() == null || !cabinet.getAdmin().getId().equals(adminUser.getId())) {
            throw new PersonnelleException("Ce cabinet ne vous appartient pas ");
        }
        return cabinet;
    }

    private List<DossieMedicaleResponse> mapToListe(List<Dossier_medical> list) {
        return list.stream().map(this::mapToResponse).toList();
    }

    private DossieMedicaleResponse mapToResponse(Dossier_medical dossier) {
        return new DossieMedicaleResponse(
                dossier.getId(),
                dossier.getDiagnostic(),
                dossier.getObservation(),
                dossier.getTraitement(),
                dossier.getDate_consultation(),
                dossier.getPatient() != null ? dossier.getPatient().getId() : null,
                dossier.getPatient() != null && dossier.getPatient().getUser() != null
                        ? dossier.getPatient().getUser().getName()
                        : null,
                dossier.getPatient() != null ? dossier.getPatient().getPhotoUrl() : null,
                dossier.getMedecin() != null ? dossier.getMedecin().getId() : null,
                dossier.getMedecin() != null ? dossier.getMedecin().getPrenom() : null,
                dossier.getMedecin() != null ? dossier.getMedecin().getNom() : null,
                dossier.getMedecin() != null ? dossier.getMedecin().getPhotoUrl() : null,
                dossier.getRendezvous() != null ? dossier.getRendezvous().getId() : null
        );
    }


}