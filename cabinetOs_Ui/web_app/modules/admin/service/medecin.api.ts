import { api } from "@/lib/api";
import type {
  Medecin,
  MedecinAccount,
  MedecinImportResult,
  MedecinPayload,
  MedecinSelfUpdatePayload,
  MedecinUpdatePayload,
  PageResponse,
} from "../schema/types";
import { normaliserPage } from "./pagination";

function normalizeMessage(data: unknown): string {
  return typeof data === "string" ? data : String(data ?? "");
}

function normalizeMedecin(medecin: Medecin): Medecin {
  const hasAccount =
    typeof medecin.hasAccount === "boolean"
      ? medecin.hasAccount
      : medecin.email != null;
  return {
    ...medecin,
    nom: medecin.nom ?? "",
    prenom: medecin.prenom ?? "",
    specialite: medecin.specialite ?? "",
    numeroOrder: medecin.numeroOrder ?? "",
    hasAccount,
    accountId: medecin.accountId ?? null,
    accountActive: hasAccount ? (medecin.accountActive ?? true) : null,
  };
}

export async function getMedecinsByCabinet(
  cabinetId: string
): Promise<Medecin[]> {
  const response = await api.get<Medecin[]>(
    `/Admin/api/medecin/cabinet/${cabinetId}`
  );
  return Array.isArray(response.data)
    ? response.data.map(normalizeMedecin)
    : [];
}

/** Version paginée, ajoutée à côté de `getMedecinsByCabinet` pour ne rien casser. */
export async function getMedecinsByCabinetPage(
  cabinetId: string,
  page = 0,
  size = 20
): Promise<PageResponse<Medecin>> {
  const response = await api.get<unknown>(
    `/Admin/api/medecin/cabinet/${cabinetId}/page`,
    { params: { page, size } }
  );
  const resultat = normaliserPage<Medecin>(response.data);
  return { ...resultat, content: resultat.content.map(normalizeMedecin) };
}

export async function getMedecin(medecinId: string): Promise<Medecin> {
  const response = await api.get<Medecin>(`/Admin/api/medecin/${medecinId}`);
  return normalizeMedecin(response.data);
}

export async function getMyProfile(): Promise<Medecin> {
  const response = await api.get<Medecin>("/api/medecin/me");
  return normalizeMedecin(response.data);
}

export async function updateMyProfile(
  payload: MedecinSelfUpdatePayload
): Promise<Medecin> {
  const response = await api.put<Medecin>("/api/medecin/me", payload);
  return normalizeMedecin(response.data);
}

export async function uploadMyPhoto(file: File): Promise<Medecin> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await api.post<Medecin>("/api/medecin/me/photo", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return normalizeMedecin(response.data);
}

export async function deleteMyPhoto(): Promise<Medecin> {
  const response = await api.delete<{ profile: Medecin }>(
    "/api/medecin/me/photo"
  );
  const profile =
    (response.data as { profile?: Medecin })?.profile ??
    (response.data as unknown as Medecin);
  return normalizeMedecin(profile);
}

export async function createMedecin(
  payload: MedecinPayload
): Promise<Medecin> {
  const response = await api.post<Medecin>(
    "/Admin/api/medecin/create",
    payload
  );
  return response.data;
}

export async function updateMedecin(
  payload: MedecinUpdatePayload
): Promise<string> {
  const response = await api.put<string>("/Admin/api/medecin/update", payload);
  return normalizeMessage(response.data);
}

export async function deleteMedecin(medecinId: string): Promise<string> {
  const response = await api.delete<string>(
    `/Admin/api/medecin/delete/${medecinId}`
  );
  return normalizeMessage(response.data);
}

export async function createMedecinAccount(input: {
  medecinId: string;
  email: string;
}): Promise<MedecinAccount> {
  const response = await api.post<MedecinAccount>(
    "/Admin/api/medecin/account/create",
    { medecinId: input.medecinId, email: input.email }
  );
  return response.data;
}

export async function setUserAccountActive(input: {
  accountId: string;
  active: boolean;
}): Promise<string> {
  const action = input.active ? "activate" : "deactivate";
  const response = await api.patch<string>(
    `/Admin/api/user/${action}/${input.accountId}`
  );
  return normalizeMessage(response.data);
}

export async function importMedecins(
  file: File,
  cabinetId: string
): Promise<MedecinImportResult> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("cabinetId", cabinetId);
  const response = await api.post<MedecinImportResult>(
    "/Admin/api/medecin/import",
    formData
  );
  return response.data;
}

export async function exportMedecins(
  format: "csv" | "xlsx",
  cabinetId: string
): Promise<Blob> {
  const response = await api.get<Blob>("/Admin/api/medecin/export", {
    params: { format, cabinetId },
    responseType: "blob",
  });
  return response.data;
}
