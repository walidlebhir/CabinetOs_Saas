import { api } from "@/lib/api";
import type {
  Abonnement,
  AbonnementMessage,
  ChangerPlanPayload,
  Paiement,
  Periode,
  PlanAbonnement,
  QuotaUsage,
} from "../schema/types";

export async function getPlans(): Promise<PlanAbonnement[]> {
  const response = await api.get<PlanAbonnement[]>("/abonnements/plans");
  return Array.isArray(response.data) ? response.data : [];
}

export async function getAbonnement(
  cabinetId: string
): Promise<Abonnement> {
  const response = await api.get<Abonnement>(`/abonnements/${cabinetId}`);
  return response.data;
}

export async function getPaiements(cabinetId: string): Promise<Paiement[]> {
  const response = await api.get<Paiement[]>(`/abonnements/${cabinetId}/paiements`);
  return Array.isArray(response.data) ? response.data : [];
}

export async function getQuotaUsage(cabinetId: string): Promise<QuotaUsage> {
  const response = await api.get<QuotaUsage>(`/abonnements/${cabinetId}/quota`);
  return response.data;
}

export async function activerAbonnementGratuit(
  cabinetId: string
): Promise<Abonnement> {
  const response = await api.post<Abonnement>(
    `/abonnements/${cabinetId}/gratuit`
  );
  return response.data;
}

export async function changerPlan(
  cabinetId: string,
  payload: ChangerPlanPayload
): Promise<Abonnement> {
  const response = await api.patch<Abonnement>(
    `/abonnements/${cabinetId}/plan`,
    payload
  );
  return response.data;
}

export async function annulerAbonnement(
  cabinetId: string
): Promise<AbonnementMessage> {
  const response = await api.patch<AbonnementMessage>(
    `/abonnements/${cabinetId}/annuler`
  );
  return response.data;
}

export async function suspendreAbonnement(
  cabinetId: string
): Promise<Abonnement> {
  const response = await api.patch<Abonnement>(
    `/abonnements/${cabinetId}/suspendre`
  );
  return response.data;
}

export async function reactiverAbonnement(
  cabinetId: string
): Promise<Abonnement> {
  const response = await api.patch<Abonnement>(
    `/abonnements/${cabinetId}/reactiver`
  );
  return response.data;
}

export function periodeParDefaut(prixAnnuel: number): Periode {
  return prixAnnuel > 0 ? "ANNUEL" : "MENSUEL";
}
