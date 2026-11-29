package com.OS.ClinicOs.dossiermedical.services;


import com.OS.ClinicOs.audit.Infra.Entity.Enum.Action;
import com.OS.ClinicOs.audit.annotation.Audit;
import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.cabinet.repository.CabinetRepository;
import com.OS.ClinicOs.dossiermedical.dto.DossieMedicaleRequest;
import com.OS.ClinicOs.dossiermedical.dto.DossieMedicaleResponse;
import com.OS.ClinicOs.dossiermedical.dto.DossieMedicaleUpdateRequest;
import com.OS.ClinicOs.dossiermedical.entity.DocumentMedical;
import com.OS.ClinicOs.dossiermedical.entity.Dossier_medical;
import com.OS.ClinicOs.dossiermedical.repository.DocumentMedicalRepository;
import com.OS.ClinicOs.dossiermedical.repository.DossiermedicalRepository;
import com.OS.ClinicOs.medecin.entity.Medecin;
import com.OS.ClinicOs.secretaire.repository.SecretaireRepository;
import com.OS.ClinicOs.shared.dto.PageResponse;
import com.OS.ClinicOs.shared.exception.exception_per.PersonnelleException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.shared.pagination.PageResponseFactory;
import com.OS.ClinicOs.shared.storage.FileStorageService;
import com.OS.ClinicOs.user.entity.Enum.Role;
import com.OS.ClinicOs.user.entity.User;
import com.OS.ClinicOs.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class DossieMedicalService {


    private final UserRepository userrepository;
    private final DossiermedicalRepository dossiermedicalerepository;
    private final CabinetRepository cabinetRepository;
    private final SecretaireRepository secretaireRepository;
    private final DossierAffectationService affectationService;
    private final FileStorageService fileStorageService;
    private final DocumentMedicalRepository documentMedicalRepository;

    public DossieMedicalService(UserRepository userrepository,
            DossiermedicalRepository dossiermedicalerepository,
            CabinetRepository cabinetRepository, SecretaireRepository secretaireRepository,
            DossierAffectationService affectationService,
            FileStorageService fileStorageService,
            DocumentMedicalRepository documentMedicalRepository) {
        this.userrepository = userrepository;
        this.dossiermedicalerepository = dossiermedicalerepository;
        this.cabinetRepository = cabinetRepository;
        this.secretaireRepository = secretaireRepository;
        this.affectationService = affectationService;
        this.fileStorageService = fileStorageService;
        this.documentMedicalRepository = documentMedicalRepository;
    }


    // create dossie medicale
    @Transactional
    public ResponseEntity<String> CreateNewMedicaldocs(String user_name_connect , DossieMedicaleRequest request_data ){

        affectationService.creer(user_name_connect, request_data);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body("Dossier cree. Une demande de rattachement attend la validation du patient.");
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
        return mapToListe(
                dossiermedicalerepository.findAllByMedecin_Cabinet_Id(cabinet.getId())
        );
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

    @Audit(operation = Action.READ, description = "Listing pagine des dossiers medicaux d'un medecin")
    public PageResponse<DossieMedicaleResponse> getDossiersParMedecinPage(
            Medecin medecin, int page, int size) {
        return PageResponseFactory.fromList(getDossiersParMedecin(medecin), page, size);
    }

    @Audit(operation = Action.READ, description = "Listing pagine des dossiers medicaux du cabinet par l'admin")
    public PageResponse<DossieMedicaleResponse> getDossiersDuCabinetParAdminPage(
            User adminUser, UUID cabinetId, int page, int size) {
        return PageResponseFactory.fromList(getDossiersDuCabinetParAdmin(adminUser, cabinetId), page, size);
    }

    @Audit(operation = Action.READ, description = "Listing pagine des dossiers medicaux du cabinet par la secretaire")
    public PageResponse<DossieMedicaleResponse> getDossiersDuCabinetParSecretairePage(
            User secretaireUser, int page, int size) {
        return PageResponseFactory.fromList(getDossiersDuCabinetParSecretaire(secretaireUser), page, size);
    }

    public PageResponse<DossieMedicaleResponse> getDossiersParCabinetPage(
            UUID cabinetId, int page, int size) {
        return PageResponseFactory.fromList(getDossiersParCabinet(cabinetId), page, size);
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

    // =====================================================================
    // Upload du dossier de documents médicaux
    // =====================================================================

    /**
     * Enregistre un dossier de fichiers (documents médicaux) pour un dossier
     * médical, crée un {@link DocumentMedical} par fichier et mémorise le lien
     * du dossier sur l'entité {@link Dossier_medical}.
     */

    @Transactional
    @Audit(operation = Action.UPDATE, description = "Upload du dossier de documents medicaux")
    public DossieMedicaleResponse uploadFolder(User acteur, UUID dossierId, List<MultipartFile> files)

            throws IOException {
                Dossier_medical dossier = dossiermedicalerepository.findById(dossierId)

                .orElseThrow(() -> new RessourceNotFoundException(
                        "Dossier medical introuvable avec l'id : " + dossierId
                ));

        verifierAccesDossier(acteur, dossier);

        List<String> storedFiles;
        try {
            storedFiles = fileStorageService.storeDossierFolder(dossierId, files);
        } catch (IllegalArgumentException e) {
            throw new PersonnelleException(e.getMessage());
        }

        String firstPath = storedFiles.get(0);
        String folderPath = firstPath.substring(0, firstPath.lastIndexOf('/'));
        dossier.setFolderUrl(fileStorageService.getUrlFor(folderPath));

        List<DocumentMedical> documents = new ArrayList<>();

        for (int i = 0; i < storedFiles.size(); i++) {
            MultipartFile file = files.get(i);
            documents.add(documentMedicalRepository.save(DocumentMedical.builder()
                    .dossierMedical(dossier)
                    .nom(file.getOriginalFilename())
                    .chemin(storedFiles.get(i))
                    .url(fileStorageService.getUrlFor(storedFiles.get(i)))
                    .contentType(file.getContentType())
                    .taille(file.getSize())
                    .build()));
        }

        if (dossier.getDocuments() != null) {
            dossier.getDocuments().addAll(documents);
        }

        return mapToResponse(
                dossiermedicalerepository.save(dossier)
        );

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
        return DossieMedicaleResponse.from(dossier);
    }


}