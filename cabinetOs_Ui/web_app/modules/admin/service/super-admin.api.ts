import { api } from "@/lib/api";
import type {
  CabinetInfo,
  CabinetStaffStats,
  CabinetStaffUser,
  PageResponse,
  SuperAdminAbonnement,
  SuperAdminAbonnementFilters,
  SuperAdminCabinet,
  SuperAdminCabinetDetail,
  SuperAdminCabinetFilters,
  SuperAdminDashboard,
  SuperAdminPlan,
  SuperAdminUser,
  SuperAdminUserFilters,
  SuperAdminUsersStats,
} from "../schema/types";

/** Le backend attend des chaines vides pour "aucun filtre" : on les retire. */
function buildParams(
  filters: Record<string, string | number | boolean | undefined>
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(filters).filter(([, value]) => {
      if (value === undefined || value === null) return false;
      if (typeof value === "string") return value.trim().length > 0;
      return true;
    })
  ) as Record<string, string>;
}

/**
 * Tolere une reponse non paginee (tableau) en plus de l'enveloppe attendue.
 * Evite que le listing entier ne casse l'ecran si le backend tourne encore
 * sur une version anterieure, et sert aussi de garde-fou si le JSON est vide.
 */
function normaliserPage<T>(
  data: PageResponse<T> | T[] | null | undefined,
  page: number,
  size: number
): PageResponse<T> {
  if (Array.isArray(data)) {
    return {
      content: data,
      page: 0,
      size: data.length || size,
      total: data.length,
      totalPages: data.length > 0 ? 1 : 0,
    };
  }

  if (!data || !Array.isArray(data.content)) {
    return { content: [], page: 0, size, total: 0, totalPages: 0 };
  }

  return {
    content: data.content,
    page: typeof data.page === "number" ? data.page : page,
    size: typeof data.size === "number" ? data.size : size,
    total: typeof data.total === "number" ? data.total : data.content.length,
    totalPages:
      typeof data.totalPages === "number" ? data.totalPages : 0,
  };
}

export async function getSuperAdminDashboard(): Promise<SuperAdminDashboard> {
  const response = await api.get<SuperAdminDashboard>(
    "/admin/cabinets/statistiques"
  );
  return response.data;
}

export async function getSuperAdminCabinets(
  filters: SuperAdminCabinetFilters = {}
): Promise<SuperAdminCabinet[]> {
  const params = buildParams(filters as Record<string, string>);

  const hasFilters = Object.keys(params).length > 0;
  const response = hasFilters
    ? await api.get<SuperAdminCabinet[]>("/admin/cabinets/recherche", { params })
    : await api.get<SuperAdminCabinet[]>("/admin/cabinets");

  return Array.isArray(response.data) ? response.data : [];
}

export async function getSuperAdminCabinetDetail(
  cabinetId: string
): Promise<SuperAdminCabinetDetail> {
  const response = await api.get<SuperAdminCabinetDetail>(
    `/admin/cabinets/${cabinetId}`
  );
  return response.data;
}

export async function activerSuperAdminCabinet(
  cabinetId: string
): Promise<SuperAdminCabinet> {
  const response = await api.patch<SuperAdminCabinet>(
    `/admin/cabinets/${cabinetId}/activer`
  );
  return response.data;
}

export async function suspendreSuperAdminCabinet(
  cabinetId: string
): Promise<SuperAdminCabinet> {
  const response = await api.patch<SuperAdminCabinet>(
    `/admin/cabinets/${cabinetId}/suspendre`
  );
  return response.data;
}

export async function getSuperAdminUsers(
  filters: SuperAdminUserFilters = {},
  page = 0,
  size = 20
): Promise<PageResponse<SuperAdminUser>> {
  const params = {
    ...buildParams(filters as Record<string, string>),
    page: String(Math.max(0, page)),
    size: String(Math.max(1, size)),
  };

  const response = await api.get<PageResponse<SuperAdminUser> | SuperAdminUser[]>(
    "/admin/users",
    { params }
  );

  return normaliserPage<SuperAdminUser>(response.data, page, size);
}

export async function getSuperAdminUsersStats(): Promise<SuperAdminUsersStats> {
  const response = await api.get<SuperAdminUsersStats>("/admin/users/statistiques");
  return response.data;
}

export async function getSuperAdminPlans(): Promise<SuperAdminPlan[]> {
  const response = await api.get<SuperAdminPlan[]>("/admin/abonnements/plans");
  return Array.isArray(response.data) ? response.data : [];
}

export async function getSuperAdminAbonnements(
  filters: SuperAdminAbonnementFilters = {}
): Promise<SuperAdminAbonnement[]> {
  const params = buildParams(filters as Record<string, string>);

  const hasFilters = Object.keys(params).length > 0;
  const response = hasFilters
    ? await api.get<SuperAdminAbonnement[]>("/admin/abonnements", { params })
    : await api.get<SuperAdminAbonnement[]>("/admin/abonnements");

  return Array.isArray(response.data) ? response.data : [];
}

export async function getSuperAdminAbonnementsDuPlan(
  planId: string
): Promise<SuperAdminAbonnement[]> {
  const response = await api.get<SuperAdminAbonnement[]>(
    `/admin/abonnements/plans/${planId}/abonnements`
  );
  return Array.isArray(response.data) ? response.data : [];
}

/*
 * Espace admin du cabinet.
 *
 * Le backend ne se contente pas du role : il verifie aussi que l'appelant est
 * bien le proprietaire du cabinet demande. Le selected cabinet stocke dans le
 * navigateur n'est donc qu'un confort d'affichage, jamais une autorisation.
 */

export async function getCabinetStaffInfos(
  cabinetId: string
): Promise<CabinetInfo> {
  const response = await api.get<CabinetInfo>(`/cabinet/staff/${cabinetId}/infos`);
  return response.data;
}

export async function getCabinetStaffUsers(
  cabinetId: string
): Promise<CabinetStaffUser[]> {
  const response = await api.get<CabinetStaffUser[]>(
    `/cabinet/staff/${cabinetId}/users`
  );
  return Array.isArray(response.data) ? response.data : [];
}

export async function getCabinetStaffStats(
  cabinetId: string
): Promise<CabinetStaffStats> {
  const response = await api.get<CabinetStaffStats>(
    `/cabinet/staff/${cabinetId}/users/statistiques`
  );
  return response.data;
}
