import { api } from "@/lib/api";
import { normaliserPage } from "@/modules/admin/service/pagination";
import type { PageResponse } from "@/modules/admin/schema/types";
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

/** Version paginée, ajoutée à côté de `rechercherPatients` pour ne rien casser. */
export async function rechercherPatientsPage(
  recherche: string,
  page = 0,
  size = 20
): Promise<PageResponse<PatientSearch>> {
  const response = await api.get<unknown>("/api/secretaire/patients/page", {
    params: { recherche, page, size },
  });
  return normaliserPage<PatientSearch>(response.data);
}
