package com.OS.ClinicOs.statistique.services;

import com.OS.ClinicOs.cabinet.entity.Cabinet;
import com.OS.ClinicOs.cabinet.repository.CabinetRepository;
import com.OS.ClinicOs.medecin.repository.MedecinRepository;
import com.OS.ClinicOs.renezvous.entity.Enum.Status_RendezVous;
import com.OS.ClinicOs.renezvous.entity.Rendezvous;
import com.OS.ClinicOs.renezvous.repository.RendezvousRepository;
import com.OS.ClinicOs.secretaire.repository.SecretaireRepository;
import com.OS.ClinicOs.shared.exception.exception_per.AccesInterditException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import com.OS.ClinicOs.statistique.dto.ActivitePoint;
import com.OS.ClinicOs.statistique.dto.RepartitionSpecialite;
import com.OS.ClinicOs.statistique.dto.StatistiqueAccepterResponse;
import com.OS.ClinicOs.statistique.dto.StatistiqueCabinetResponse;
import com.OS.ClinicOs.statistique.dto.StatistiquePersonnelResponse;
import com.OS.ClinicOs.statistique.dto.StatistiqueRendezvousResponse;
import com.OS.ClinicOs.statistique.dto.TopMedecin;
import com.OS.ClinicOs.user.entity.User;
import com.OS.ClinicOs.user.repository.UserRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;

/**
 * Source unique des chiffres du dashboard. Chaque method verifie d'abord le
 * cabinet de l'appelant : le role donne l'acces a la fonction, le cabinet
 * donne l'acces aux donnees.
 */




@Service
public class StatistiqueService {

    private static final int PREMIERE_HEURE = 8;
    private static final int DERNIERE_HEURE = 18;

    private final UserRepository userRepository;
    private final CabinetRepository cabinetRepository;
    private final MedecinRepository medecinRepository;
    private final SecretaireRepository secretaireRepository;
    private final RendezvousRepository rendezvousRepository;

    public StatistiqueService(
            UserRepository userRepository,
            CabinetRepository cabinetRepository,
            MedecinRepository medecinRepository,
            SecretaireRepository secretaireRepository,
            RendezvousRepository rendezvousRepository
    ) {
        this.userRepository = userRepository;
        this.cabinetRepository = cabinetRepository;
        this.medecinRepository = medecinRepository;
        this.secretaireRepository = secretaireRepository;
        this.rendezvousRepository = rendezvousRepository;
    }

    @Transactional(readOnly = true)
    public StatistiqueCabinetResponse getTableauDeBord(UUID cabinetIdDemande, UserDetails connecte) {
        UUID cabinetId = resoudreCabinetId(cabinetIdDemande, connecte);

        StatistiqueRendezvousResponse rendezvous = buildRendezvous(cabinetId);
        StatistiquePersonnelResponse personnel = buildPersonnel(cabinetId);
        List<ActivitePoint> activite = buildActiviteJournaliere(cabinetId);

        LocalDate fin = LocalDate.now();
        LocalDate debut = fin.withDayOfMonth(1);
        List<Object[]> parMedecin = rendezvousRepository.countRendezvousParMedecin(cabinetId, debut, fin);

        return new StatistiqueCabinetResponse(
                rendezvous,
                personnel,
                activite,
                toTopMedecins(parMedecin),
                toRepartitionSpecialites(parMedecin),
                periodeLaPlusChargee(activite),
                "Aujourd'hui"
        );
    }

    @Transactional(readOnly = true)
    public StatistiqueRendezvousResponse getRendezvous(UUID cabinetIdDemande, UserDetails connecte) {
        return buildRendezvous(resoudreCabinetId(cabinetIdDemande, connecte));
    }

    private StatistiqueRendezvousResponse buildRendezvous(UUID cabinetId) {
        long total = count(cabinetId, null);
        long acceptes = count(cabinetId, Status_RendezVous.CONFIRME)
                + count(cabinetId, Status_RendezVous.TERMINE);

        return new StatistiqueRendezvousResponse(
                total,
                acceptes,
                count(cabinetId, Status_RendezVous.EN_ATTENTE),
                count(cabinetId, Status_RendezVous.TERMINE),
                count(cabinetId, Status_RendezVous.ANNULE),
                count(cabinetId, Status_RendezVous.ABSENT),
                pourcentage(acceptes, total)
        );
    }

    @Transactional(readOnly = true)
    public StatistiqueAccepterResponse getRendezvousAccepter(UUID cabinetIdDemande, UserDetails connecte) {
        StatistiqueRendezvousResponse rendezvous = getRendezvous(cabinetIdDemande, connecte);
        return new StatistiqueAccepterResponse(
                rendezvous.acceptes(),
                rendezvous.total(),
                rendezvous.tauxAcceptation()
        );
    }

    @Transactional(readOnly = true)
    public StatistiquePersonnelResponse getPersonnel(UUID cabinetIdDemande, UserDetails connecte) {
        return buildPersonnel(resoudreCabinetId(cabinetIdDemande, connecte));
    }

    private StatistiquePersonnelResponse buildPersonnel(UUID cabinetId) {
        long medecins = cabinetId == null
                ? medecinRepository.count()
                : medecinRepository.countByCabinet_Id(cabinetId);
        long secretaires = cabinetId == null
                ? secretaireRepository.count()
                : secretaireRepository.countByCabinet_Id(cabinetId);

        return new StatistiquePersonnelResponse(
                medecins,
                secretaires,
                rendezvousRepository.countPatientsStatistique(cabinetId)
        );
    }

    @Transactional(readOnly = true)
    public List<ActivitePoint> getActiviteJournaliere(UUID cabinetIdDemande, UserDetails connecte) {
        return buildActiviteJournaliere(resoudreCabinetId(cabinetIdDemande, connecte));
    }

    private List<ActivitePoint> buildActiviteJournaliere(UUID cabinetId) {
        Map<Integer, long[]> parHeure = new LinkedHashMap<>();
        for (int heure = PREMIERE_HEURE; heure <= DERNIERE_HEURE; heure++) {
            parHeure.put(heure, new long[2]);
        }

        for (Rendezvous rendezvous : rendezvousRepository.findActiviteDuJour(cabinetId, LocalDate.now())) {
            if (rendezvous.getHeureDebut() == null) {
                continue;
            }
            long[] compteurs = parHeure.get(rendezvous.getHeureDebut().getHour());
            if (compteurs == null) {
                continue;
            }
            compteurs[0]++;
            if (estAccepte(rendezvous.getStatus())) {
                compteurs[1]++;
            }
        }

        List<ActivitePoint> points = new ArrayList<>();
        parHeure.forEach((heure, compteurs) -> points.add(new ActivitePoint(
                String.format("%02dh", heure),
                compteurs[0],
                compteurs[1]
        )));
        return points;
    }

    @Transactional(readOnly = true)
    public List<TopMedecin> getTopMedecins(UUID cabinetIdDemande, UserDetails connecte) {
        UUID cabinetId = resoudreCabinetId(cabinetIdDemande, connecte);
        return toTopMedecins(rendezvousRepository.countRendezvousParMedecin(
                cabinetId, debutMois(), LocalDate.now()
        ));
    }

    @Transactional(readOnly = true)
    public List<RepartitionSpecialite> getRepartitionSpecialites(UUID cabinetIdDemande, UserDetails connecte) {
        UUID cabinetId = resoudreCabinetId(cabinetIdDemande, connecte);
        return toRepartitionSpecialites(rendezvousRepository.countRendezvousParMedecin(
                cabinetId, debutMois(), LocalDate.now()
        ));
    }

    /**
     * Le cabinet n'est jamais une donnee de confiance : il est deduit du compte
     * connecte, puis confronte a l'identifiant eventuellement envoye par le client.
     */
    private UUID resoudreCabinetId(UUID cabinetIdDemande, UserDetails connecte) {
        if (connecte == null) {
            throw new AccesInterditException("Authentification requise pour consulter les statistiques");
        }

        User user = userRepository.findByEmailAndDeletedAtIsNull(connecte.getUsername());
        if (user == null) {
            throw new AccesInterditException("Compte introuvable");
        }

        return switch (user.getRole()) {
            case SUPER_ADMIN -> {
                if (cabinetIdDemande == null) {
                    yield null; // aucune restriction : statistiques plateforme
                }
                yield cabinetRepository.findById(cabinetIdDemande)
                        .orElseThrow(() -> new RessourceNotFoundException("Cabinet introuvable"))
                        .getId();
            }
            case ADMIN -> {
                if (cabinetIdDemande != null) {
                    Cabinet cabinet = cabinetRepository.findById(cabinetIdDemande)
                            .orElseThrow(() -> new RessourceNotFoundException("Cabinet introuvable"));
                    if (cabinet.getAdmin() == null || !cabinet.getAdmin().getId().equals(user.getId())) {
                        throw new AccesInterditException("Ce cabinet ne vous appartient pas");
                    }
                    yield cabinet.getId();
                }
                yield cabinetRepository.findByAdmin_Email(user.getEmail()).stream()
                        .findFirst()
                        .orElseThrow(() -> new RessourceNotFoundException("Aucun cabinet pour cet administrateur"))
                        .getId();
            }
            case MEDECIN -> verifierCabinet(cabinetIdDemande,
                    medecinRepository.findByUser_Email(user.getEmail())
                            .orElseThrow(() -> new RessourceNotFoundException("Profil medecin introuvable"))
                            .getCabinet(),
                    "medecin");
            case SECRETAIRE -> verifierCabinet(cabinetIdDemande,
                    secretaireRepository.findByUser_Email(user.getEmail())
                            .orElseThrow(() -> new RessourceNotFoundException("Profil secretaire introuvable"))
                            .getCabinet(),
                    "secretaire");
            default -> throw new AccesInterditException("Acces reserve a l'equipe du cabinet");
        };
    }

    private UUID verifierCabinet(UUID cabinetIdDemande, Cabinet cabinet, String profil) {
        if (cabinet == null) {
            throw new RessourceNotFoundException("Aucun cabinet associe a ce profil " + profil);
        }
        if (cabinetIdDemande != null && !cabinet.getId().equals(cabinetIdDemande)) {
            throw new AccesInterditException("Acces refuse a un autre cabinet");
        }
        return cabinet.getId();
    }

    private long count(UUID cabinetId, Status_RendezVous statut) {
        return rendezvousRepository.countStatistique(cabinetId, statut);
    }

    private boolean estAccepte(Status_RendezVous statut) {
        return statut == Status_RendezVous.CONFIRME || statut == Status_RendezVous.TERMINE;
    }

    private double pourcentage(long valeur, long total) {
        if (total == 0) {
            return 0;
        }
        return Math.round(valeur * 10000.0 / total) / 100.0;
    }

    private LocalDate debutMois() {
        return LocalDate.now().withDayOfMonth(1);
    }

    private String periodeLaPlusChargee(List<ActivitePoint> activite) {
        ActivitePoint pic = activite.stream()
                .max(Comparator.comparingLong(ActivitePoint::rendezvous))
                .orElse(null);
        return pic == null || pic.rendezvous() == 0 ? "—" : pic.time() + "00";
    }

    private List<TopMedecin> toTopMedecins(List<Object[]> lignes) {
        return lignes.stream()
                .map(ligne -> {
                    String nom = texte(ligne[1]);
                    String prenom = texte(ligne[2]);
                    String identite = (prenom + " " + nom).trim();
                    return new TopMedecin(
                            Objects.toString(ligne[0], null),
                            identite.isEmpty() ? "Medecin" : "Dr. " + identite,
                            texte(ligne[3]).isEmpty() ? "Non renseignee" : texte(ligne[3]),
                            ((Number) ligne[4]).longValue()
                    );
                })
                .limit(5)
                .toList();
    }

    private List<RepartitionSpecialite> toRepartitionSpecialites(List<Object[]> lignes) {
        Map<String, Long> totals = new LinkedHashMap<>();
        long ensemble = 0;
        for (Object[] ligne : lignes) {
            long nombre = ((Number) ligne[4]).longValue();
            String specialite = texte(ligne[3]);
            if (specialite.isEmpty()) {
                specialite = "Non renseignee";
            }
            totals.merge(specialite, nombre, Long::sum);
            ensemble += nombre;
        }

        long totalSpecialites = ensemble;
        return totals.entrySet().stream()
                .map(entry -> new RepartitionSpecialite(
                        entry.getKey(),
                        entry.getValue(),
                        pourcentage(entry.getValue(), totalSpecialites)
                ))
                .sorted(Comparator.comparingLong(RepartitionSpecialite::count).reversed())
                .limit(5)
                .toList();
    }

    private String texte(Object valeur) {

        return valeur == null ? "" : valeur.toString().trim();
    }
}
