import { api } from "@/lib/api";
import type {
  ActivitePoint,
  RepartitionSpecialite,
  StatistiqueAccepter,
  StatistiqueCabinet,
  StatistiquePersonnel,
  StatistiqueRendezvous,
  TopMedecinStat,
} from "../schema/types";

/**
 * Le cabinetId reste optionnel : l'admin est rattache a son propre cabinet,
 * le medecin et la secretaire au leur. Le backend verifie toujours la coherence.
 */


function params(cabinetId?: string) {
  return cabinetId ? { params: { cabinetId } } : undefined;
}

export async function getStatistiqueCabinet(
  cabinetId?: string
): Promise<StatistiqueCabinet> {


  const response = await api.get<StatistiqueCabinet>(
    "/statistique/dashboard",
    params(cabinetId)
  );
  return response.data;

  
}

export async function getStatistiqueRendezvous(
  cabinetId?: string
): Promise<StatistiqueRendezvous> {
  const response = await api.get<StatistiqueRendezvous>(
    "/statistique/rendez-vous",
    params(cabinetId)
  );
  return response.data;
}

export async function getStatistiqueAccepter(
  cabinetId?: string
): Promise<StatistiqueAccepter> {
  const response = await api.get<StatistiqueAccepter>(
    "/statistique/rendez-vous/accepter",
    params(cabinetId)
  );
  return response.data;
}

export async function getStatistiquePersonnel(
  cabinetId?: string
): Promise<StatistiquePersonnel> {
  const response = await api.get<StatistiquePersonnel>(
    "/statistique/personnel",
    params(cabinetId)
  );
  return response.data;
}

export async function getActiviteStatistique(
  cabinetId?: string
): Promise<ActivitePoint[]> {
  const response = await api.get<ActivitePoint[]>(
    "/statistique/activite",
    params(cabinetId)
  );
  return Array.isArray(response.data) ? response.data : [];
}

export async function getTopMedecinsStatistique(
  cabinetId?: string
): Promise<TopMedecinStat[]> {
  const response = await api.get<TopMedecinStat[]>(
    "/statistique/medecins/top",
    params(cabinetId)
  );
  return Array.isArray(response.data) ? response.data : [];
}

export async function getSpecialitesStatistique(
  cabinetId?: string
): Promise<RepartitionSpecialite[]> {
  const response = await api.get<RepartitionSpecialite[]>(
    "/statistique/specialites",
    params(cabinetId)
  );
  return Array.isArray(response.data) ? response.data : [];
}
