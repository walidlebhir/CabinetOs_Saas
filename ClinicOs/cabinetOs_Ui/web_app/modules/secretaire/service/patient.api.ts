import { api } from "@/lib/api";
import type { PatientSearch } from "../schema/types";

// Recherche des patients par nom ou email — prise de rendez-vous par la secretaire
export async function rechercherPatients(
  recherche: string
): Promise<PatientSearch[]> {
  const response = await api.get<PatientSearch[]>("/api/secretaire/patients", {
    params: { recherche },
  });
  return Array.isArray(response.data) ? response.data : [];
}
