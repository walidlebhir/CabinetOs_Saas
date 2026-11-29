export type CabinetStatus = "ACTIF" | "INACTIF";

export type CabinetHome = {
  id: string;
  nom: string;
  specialite: string;
  ville: string | null;
  localisation: string | null;
  status: CabinetStatus;
  nombreMedecins: number;
  latitude: number | null;
  longitude: number | null;
};

export type MedecinDetail = {
  id: string;
  nom: string;
  prenom: string;
  specialite: string;
  numeroOrder: string;
  teliphone: string | null;
  biographie: string | null;
  anneesExperience: number;
  photoUrl: string | null;
};

export type CabinetDetail = {
  id: string;
  nom: string;
  specialite: string;
  ville: string | null;
  localisation: string | null;
  status: CabinetStatus;
  medecins: MedecinDetail[];
};
