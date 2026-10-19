export type DossierMedical = {
  id: string;
  diagnostic: string | null;
  observation: string | null;
  traitement: string | null;
  dateConsultation: string | null;
  patientId: string | null;
  nomPatient: string | null;
  photoPatientUrl: string | null;
  medecinId: string | null;
  prenomMedecin: string | null;
  nomMedecin: string | null;
  photoMedecinUrl: string | null;
  rendezvousId: string | null;
};

export type DossierMedicalCreatePayload = {
  email_patient: string;
  diagnostique: string;
  observation: string;
  traitement: string;
  id_rendezvous: string;
  date_consultation: string | null;
};

export type DossierMedicalUpdatePayload = {
  diagnostic?: string;
  observation?: string;
  traitement?: string;
  date_consultation?: string;
};