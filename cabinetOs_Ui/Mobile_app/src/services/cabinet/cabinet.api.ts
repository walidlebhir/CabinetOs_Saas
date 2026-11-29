import { api } from '@/lib/api';
import type { CabinetDetail, CabinetHome } from '@/types/cabinet';
import type { PageResponse } from '@/types/pagination';

export async function getCabinets(): Promise<CabinetHome[]> {
  const response = await api.get<CabinetHome[]>('/home/cabinets');
  return response.data;
}

export type CabinetSearch = {
  recherche?: string;
  specialite?: string;
  ville?: string;
};

export async function getCabinetsPage(
  page = 0,
  size = 12,
  filters: CabinetSearch = {}
): Promise<PageResponse<CabinetHome>> {
  const response = await api.get<PageResponse<CabinetHome>>('/home/cabinets/page', {
    params: {
      page,
      size,
      recherche: filters.recherche?.trim() || undefined,
      specialite: filters.specialite?.trim() || undefined,
      ville: filters.ville?.trim() || undefined,
    },
  });
  return response.data;
}

export async function getCabinetSpecialites(): Promise<string[]> {
  const response = await api.get<string[]>('/home/cabinets/specialites');
  return response.data;
}

export async function getCabinetDetail(
  cabinetId: string
): Promise<CabinetDetail> {
  const response = await api.get<CabinetDetail>(
    `/home/cabinets/${cabinetId}`
  );
  return response.data;
}
