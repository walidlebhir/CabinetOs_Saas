// Patient retourne par la recherche patients (espace secretaire)
export type PatientSearch = {
  id: string;
  name: string | null;
  email: string | null;
  date_naissance: string | null;
  photoUrl: string | null;
};
