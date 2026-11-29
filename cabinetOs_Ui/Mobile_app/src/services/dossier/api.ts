import { api } from '@/lib/api';
import type { DossierMedical } from '@/types/dossier';
import type { PageResponse } from '@/types/pagination';

export type DemandeDossier = {
  id: string;
  dossierId: string;
  medecin: string;
  cabinet: string | null;
  statut: 'EN_ATTENTE' | 'ACCEPTEE' | 'REFUSEE';
  createdAt: string | null;
};

export type PatientNotification = {
  id: number;
  titre: string;
  message: string;
  lu: boolean;
  dateEnvoi: string | null;
};

export async function getDemandesDossiers() {

  return (await api.get<DemandeDossier[]>(
      '/api/patient/dossiers/demandes')).data;
}

export async function getDemandesDossiersPage(page = 0, size = 20) {
  return (await api.get<PageResponse<DemandeDossier>>(
      '/api/patient/dossiers/demandes/page',
      { params: { page, size } }
  )).data;
}

export async function getMesDossiers(page = 0, size = 20) {
  return (await api.get<PageResponse<DossierMedical>>(
      '/api/patient/dossiers/page',
      { params: { page, size } }
  )).data;
}


export async function getNotifications() {
  return (await api.get<PatientNotification[]>('/notification/me')).data;
}


export async function deciderDemande(id: string, accepter: boolean) {
  return (await api.patch<DemandeDossier>(
    `/api/patient/dossiers/demandes/${id}/${accepter ? 'accepter' : 'refuser'}`
  )).data;
}

export async function lireNotification(id: number) {
  await api.patch(`/notification/me/${id}/lu`);
}
