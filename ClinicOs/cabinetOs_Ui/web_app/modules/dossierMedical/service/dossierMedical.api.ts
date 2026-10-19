import { api } from "@/lib/api";
import type {
  DossierMedical,
  DossierMedicalCreatePayload,
  DossierMedicalUpdatePayload,
} from "../schema/types";

function normalizeMessage(data: unknown): string {
  return typeof data === "string" ? data : String(data ?? "");
}

// Liste des dossiers médicaux du cabinet (admin) — requiert un cabinetId
export async function getDossiersDuCabinet(
  cabinetId: string
): Promise<DossierMedical[]> {
  const response = await api.get<DossierMedical[]>(
    "/dossie/medicale/cabinet/list",
    { params: { cabinetId } }
  );
  return Array.isArray(response.data) ? response.data : [];
}

// Liste des dossiers médicaux du médecin connecté
export async function getDossiersDuMedecin(): Promise<DossierMedical[]> {
  const response = await api.get<DossierMedical[]>(
    "/dossie/medicale/medecin/list"
  );
  return Array.isArray(response.data) ? response.data : [];
}

// Dossier médical rattaché à un rendez-vous
export async function getDossierParRendezvous(
  rendezvousId: string
): Promise<DossierMedical> {
  const response = await api.get<DossierMedical>(
    `/dossie/medicale/rendezvous/${rendezvousId}`
  );
  return response.data;
}

// Créer un dossier médical (médecin connecté)
export async function createDossierMedical(
  payload: DossierMedicalCreatePayload
): Promise<string> {
  const response = await api.post<unknown>("/dossie/medicale/create", payload, {
    responseType: "text",
  });
  return normalizeMessage(response.data);
}

// Modifier un dossier médical (admin, secrétaire ou médecin)
export async function updateDossierMedical(
  dossierId: string,
  payload: DossierMedicalUpdatePayload
): Promise<DossierMedical> {
  const response = await api.put<DossierMedical>(
    `/dossie/medicale/update/${dossierId}`,
    payload
  );
  return response.data;
}