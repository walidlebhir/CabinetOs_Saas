import { api } from "@/lib/api";
import type { NotificationItem, NotificationPublishPayload } from "../schema/types";

function normalizeMessage(data: unknown): string {
  return typeof data === "string" ? data : String(data ?? "");
}

function asList(data: unknown): NotificationItem[] {
  return Array.isArray(data) ? (data as NotificationItem[]) : [];
}

// Admin cabinet : toutes les notifications du cabinet
export async function getNotificationsDuCabinet(
  cabinetId: string
): Promise<NotificationItem[]> {
  const response = await api.get<NotificationItem[]>("/notification/admin/all", {
    params: { cabinetId },
  });
  return asList(response.data);
}

// Admin cabinet : publier une notification à toute l'équipe
export async function publierNotification(
  cabinetId: string,
  payload: NotificationPublishPayload
): Promise<string> {
  const response = await api.post<unknown>("/notification/admin/publish", payload, {
    params: { cabinetId },
    responseType: "text",
  });
  return normalizeMessage(response.data);
}

// Admin cabinet : supprimer une notification du cabinet
export async function supprimerNotificationDuCabinet(
  id: number,
  cabinetId: string
): Promise<string> {
  const response = await api.delete<unknown>(`/notification/admin/${id}`, {
    params: { cabinetId },
    responseType: "text",
  });
  return normalizeMessage(response.data);
}

// Mes notifications (médecin / secrétaire)
export async function getMesNotifications(): Promise<NotificationItem[]> {
  const response = await api.get<NotificationItem[]>("/notification/me");
  return asList(response.data);
}

// Marquer comme lue
export async function marquerNotificationLue(id: number): Promise<string> {
  const response = await api.patch<unknown>(`/notification/me/${id}/lu`, null, {
    responseType: "text",
  });
  return normalizeMessage(response.data);
}

// Supprimer ma notification
export async function supprimerMaNotification(id: number): Promise<string> {
  const response = await api.delete<unknown>(`/notification/me/${id}`, {
    responseType: "text",
  });
  return normalizeMessage(response.data);
}