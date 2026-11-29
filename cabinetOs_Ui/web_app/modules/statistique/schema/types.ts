/** Contrat de la feature backend "statistique". */

export type StatistiqueRendezvous = {
  total: number;
  acceptes: number;
  enAttente: number;
  termines: number;
  annules: number;
  absents: number;
  tauxAcceptation: number;
};

export type StatistiquePersonnel = {
  medecins: number;
  secretaires: number;
  patients: number;
};

export type ActivitePoint = {
  time: string;
  rendezvous: number;
  acceptes: number;
};

export type TopMedecinStat = {
  id: string | null;
  name: string;
  specialite: string;
  consultations: number;
};

export type RepartitionSpecialite = {
  label: string;
  count: number;
  percent: number;
};

export type StatistiqueCabinet = {
  rendezvous: StatistiqueRendezvous;
  personnel: StatistiquePersonnel;
  activiteJournaliere: ActivitePoint[];
  topMedecins: TopMedecinStat[];
  repartitionSpecialites: RepartitionSpecialite[];
  periodePic: string;
  periodeLibelle: string;
};

export type StatistiqueAccepter = {
  acceptes: number;
  total: number;
  tauxAcceptation: number;
};
