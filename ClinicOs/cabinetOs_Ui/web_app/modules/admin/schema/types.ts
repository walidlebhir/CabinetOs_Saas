import type {
  Paiement,
  PlanAbonnement,
  QuotaUsage,
  StatutAbonnement,
} from "@/modules/abonnement/schema/types";

export type Medecin = {
  id: string;
  nom: string;
  prenom: string;
  specialite: string;
  numeroOrder: string;
  teliphone: string | null;
  biographie: string | null;
  anneesExperience: number;
  email: string | null;
  hasAccount: boolean;
  accountId: string | null;
  accountActive: boolean | null;
  cabinetId: string | null;
  cabinetNom: string | null;
  photoUrl: string | null;
};

export type MedecinPayload = {
  nom: string;
  prenom: string;
  specialite: string;
  numeroOrder: string;
  teliphone: string | null;
  biographie: string | null;
  anneesExperience: number;
  cabinetId: string;
};

export type MedecinUpdatePayload = {
  id: string;
  nom?: string;
  prenom?: string;
  specialite?: string;
  numeroOrder?: string;
  teliphone?: string | null;
  biographie?: string | null;
  anneesExperience?: number;
};

export type MedecinSelfUpdatePayload = {
  specialite?: string;
  teliphone?: string;
  biographie?: string;
  anneesExperience?: number;
};

export type MedecinAccount = {
  medecinId: string;
  email: string;
  generatedPassword?: string;
};

// Donnees de creation d'un compte patient (admin cabinet) : nom + email obligatoires
export type PatientAccountPayload = {
  nom: string;
  email: string;
  date_naissance: string | null;
  sex: string | null;
  groupe_sanguin: string | null;
  allergie: string | null;
  antecedents: string | null;
  adresse: string | null;
  ville: string | null;
};

// Reponse de creation d'un compte patient : mot de passe genere + envoye par email
export type PatientAccount = {
  patientId: string;
  email: string;
  generatedPassword?: string;
};

export type MedecinImportResult = {
  totalRows: number;
  importes: number;
  erreurs: { ligne: number; message: string }[];
};

export type Secretaire = {
  id: string;
  nom: string;
  prenom: string;
  teliphone: string | null;
  adress: string | null;
  email: string | null;
  dateEmbauche: string | null;
};

export type SecretairePayload = {
  nom: string;
  prenom: string;
  teliphone: string | null;
  adress: string | null;
  dateEmbauche: string | null;
  cabinetId: string;
};

export type SecretaireUpdatePayload = {
  id: string;
  nom?: string;
  prenom?: string;
  teliphone?: string | null;
  adresse?: string | null;
  dateEmbauche?: string | null;
  cabinetId?: string;
};

export type SecretaireSelfUpdatePayload = {
  teliphone?: string;
  adresse?: string;
};

export const WEEK_DAYS = [
  "LUNDI",
  "MARDI",
  "MERCREDI",
  "JEUDI",
  "VENDREDI",
  "SAMEDI",
  "DIMANCHE",
] as const;

export type WeekDay = (typeof WEEK_DAYS)[number];

export const TYPE_INDISPONIBILITES = [
  "CONGE",
  "URGENCE",
  "FORMATION",
  "AUTRE",
] as const;

export type TypeIndisponibilite = (typeof TYPE_INDISPONIBILITES)[number];

export type Disponibilite = {
  id: number;
  medecinId: string;
  nomMedecin: string;
  joursemaine: WeekDay;
  heurDebut: string;
  heurFin: string;
  dureCreneau: number;
  pauseDebut: string | null;
  pauseFin: string | null;
  actif: boolean;
  createdAt: string;
};

export type DisponibilitePayload = {
  medecinId: string;
  joursemaine: WeekDay;
  heurDebut: string;
  heurFin: string;
  dureCreneau: number;
  pauseDebut?: string | null;
  pauseFin?: string | null;
  actif?: boolean;
};

export type DisponibiliteUpdatePayload = {
  id: number;
  medecinId: string;
  joursemaine?: WeekDay;
  heurDebut?: string;
  heurFin?: string;
  dureCreneau?: number;
  pauseDebut?: string | null;
  pauseFin?: string | null;
  actif?: boolean;
};

export type Indisponibilite = {
  id: number;
  medecinId: string;
  nomMedecin: string;
  dateDebut: string;
  dateFin: string;
  motif: string | null;
  type: TypeIndisponibilite;
  createdAt: string;
};

export type IndisponibilitePayload = {
  medecinId: string;
  dateDebut: string;
  dateFin: string;
  motif?: string | null;
  type: TypeIndisponibilite;
};

export type IndisponibiliteUpdatePayload = {
  id: number;
  medecinId: string;
  dateDebut?: string;
  dateFin?: string;
  motif?: string | null;
  type?: TypeIndisponibilite;
};

export type DisponibiliteCreateItem = {
  joursemaine: WeekDay;
  heurDebut: string;
  heurFin: string;
  dureCreneau: number;
  pauseDebut?: string | null;
  pauseFin?: string | null;
  actif?: boolean;
};

export type IndisponibiliteCreateItem = {
  dateDebut: string;
  dateFin: string;
  motif?: string | null;
  type: TypeIndisponibilite;
};

export type PlanningCreatePayload = {
  disponibilites?: DisponibiliteCreateItem[];
  indisponibilites?: IndisponibiliteCreateItem[];
};

export type PlanningResponse = {
  disponibilites: Disponibilite[];
  indisponibilites: Indisponibilite[];
};

export type DisponibiliteMeUpdatePayload = Omit<
  DisponibiliteUpdatePayload,
  "medecinId"
>;

export type IndisponibiliteMeUpdatePayload = Omit<
  IndisponibiliteUpdatePayload,
  "medecinId"
>;

export type StatutCabinet = "ACTIF" | "INACTIF";

export type StatutCabinetLabel = "Actif" | "Inactif";

export function statutCabinetLabel(status: StatutCabinet): StatutCabinetLabel {
  return status === "ACTIF" ? "Actif" : "Inactif";
}

export type SuperAdminCabinet = {
  id: string;
  nom: string;
  specialite: string | null;
  ville: string | null;
  localisation: string | null;
  status: StatutCabinet;
  adminEmail: string | null;
  adminNom: string | null;
  nbMedecins: number;
  nbSecretaires: number;
  planCode: string | null;
  abonnementStatus: StatutAbonnement | null;
  createdAt: string | null;
};

export type SuperAdminMedecin = {
  id: string;
  nom: string;
  prenom: string;
  specialite: string | null;
  teliphone: string | null;
  email: string | null;
  photoUrl: string | null;
};

export type SuperAdminSecretaire = {
  id: string;
  nom: string;
  prenom: string;
  teliphone: string | null;
  email: string | null;
};

export type SuperAdminCabinetDetail = {
  cabinet: SuperAdminCabinet;
  statut: StatutCabinet;
  emailMedecin: string | null;
  latitude: number | null;
  longitude: number | null;
  medecins: SuperAdminMedecin[];
  secretaires: SuperAdminSecretaire[];
  quota: QuotaUsage | null;
  plan: PlanAbonnement | null;
  derniersPaiements: Paiement[];
};

export type SuperAdminRepartitionVille = {
  ville: string;
  nombreCabinets: number;
};

export type SuperAdminRepartitionPlan = {
  planCode: string;
  planNom: string;
  nombreAbonnements: number;
};

export type SuperAdminDashboard = {
  totalCabinets: number;
  cabinetsActifs: number;
  cabinetsInactifs: number;
  totalMedecins: number;
  totalSecretaires: number;
  totalPatients: number;
  totalRendezVous: number;
  rendezVousCeMois: number;
  rendezVous30Jours: number;
  abonnementsActifs: number;
  abonnementsSuspendus: number;
  abonnementsAnnules: number;
  chiffreAffairesEncaisse: number;
  devise: string;
  repartitionParVille: SuperAdminRepartitionVille[];
  repartitionParPlan: SuperAdminRepartitionPlan[];
};

export type SuperAdminCabinetFilters = {
  statut?: StatutCabinet;
  ville?: string;
  specialite?: string;
  recherche?: string;
};

export const USER_ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "MEDECIN",
  "SECRETAIRE",
  "PATIENT",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: "Super administrateur",
  ADMIN: "Admin cabinet",
  MEDECIN: "Médecin",
  SECRETAIRE: "Secrétaire",
  PATIENT: "Patient",
};

export function roleLabel(role: UserRole): string {
  return ROLE_LABELS[role];
}

export type SuperAdminUser = {
  id: string;
  name: string | null;
  email: string | null;
  role: UserRole;
  isActive: boolean | null;
  profilId: string | null;
  profilType: string | null;
  cabinetNom: string | null;
  createdAt: string | null;
};

export type SuperAdminUsersStats = {
  total: number;
  actifs: number;
  inactifs: number;
  parRole: { role: UserRole; nombre: number }[];
};

export type SuperAdminPlan = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  prixMensuel: number;
  prixAnnuel: number;
  maxSecretaires: number;
  maxPatients: number;
  maxRdvMensuels: number;
  fonctionnalites: string | null;
  actif: boolean;
  nombreAbonnements: number;
  nombreAbonnementsActifs: number;
};

export type SuperAdminAbonnement = {
  id: string;
  cabinetId: string | null;
  cabinetNom: string | null;
  cabinetVille: string | null;
  planCode: string | null;
  planNom: string | null;
  status: StatutAbonnement;
  montant: number | null;
  devise: string | null;
  nombrePaiements: number;
  dateDebut: string | null;
  dateFin: string | null;
  dateAnnulation: string | null;
  prochainFacturation: string | null;
  createdAt: string | null;
};

export type SuperAdminUserFilters = {
  role?: UserRole;
  actif?: boolean;
  recherche?: string;
};

/** `page` est en base 0, comme le Pageable du backend. */
export type PageResponse<T> = {
  content: T[];
  page: number;
  size: number;
  total: number;
  totalPages: number;
};

export type CabinetInfo = {
  id: string;
  nom: string | null;
  specialite: string | null;
  ville: string | null;
  localisation: string | null;
  status: StatutCabinet | null;
  email: string | null;
  latitude: number | null;
  longitude: number | null;
  emailActive: boolean;
  nombreMedecins: number;
  nombreSecretaires: number;
};

/**
 * Compte du cabinet visible depuis son espace admin. Les patients en sont
 * absents : le modele ne les rattache pas a un cabinet.
 */
export type CabinetStaffUser = {
  id: string;
  name: string | null;
  email: string | null;
  role: UserRole;
  isActive: boolean | null;
  profilId: string | null;
  profilType: "ADMIN" | "MEDECIN" | "SECRETAIRE" | null;
  specialite: string | null;
  telephone: string | null;
  photoUrl: string | null;
  createdAt: string | null;
};

export type CabinetStaffStats = {
  total: number;
  admins: number;
  medecins: number;
  secretaires: number;
  comptesActifs: number;
  comptesDesactives: number;
};

export type SuperAdminAbonnementFilters = {
  statut?: StatutAbonnement;
  planCode?: string;
  cabinetId?: string;
  recherche?: string;
};
