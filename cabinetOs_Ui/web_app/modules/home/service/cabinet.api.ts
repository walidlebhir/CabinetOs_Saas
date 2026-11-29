import { api } from "@/lib/api";
import { normaliserPage } from "@/modules/admin/service/pagination";
import type { PageResponse } from "@/modules/admin/schema/types";
import type { CabinetDetail, CabinetHome } from "../schema/types";

export async function getCabinets(): Promise<CabinetHome[]> {
  const response = await api.get<CabinetHome[]>("/home/cabinets");
  return Array.isArray(response.data) ? response.data : [];
}

/** Version paginée, ajoutée à côté de `getCabinets` pour ne rien casser. */
export async function getCabinetsPage(
  page = 0,
  size = 20,
  filtres: { ville?: string; specialite?: string; recherche?: string } = {}
): Promise<PageResponse<CabinetHome>> {
  const response = await api.get<unknown>("/home/cabinets/page", {
    params: { page, size, ...filtres },
  });
  return normaliserPage<CabinetHome>(response.data);
}

export async function getCabinetDetail(cabinetId: string): Promise<CabinetDetail> {
  const response = await api.get<CabinetDetail>(`/home/cabinets/${cabinetId}`);
  return response.data;
}
