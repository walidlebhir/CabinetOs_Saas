import type { PageResponse } from "@/modules/admin/schema/types";

/**
 * Certains environnements tournent encore avec l'ancien contrat `T[]`.
 * Ce normaliseur permet d'activer les consommateurs `/page` sans rendre
 * l'interface dépendante du déploiement backend.
 */
export function normaliserPage<T>(data: unknown): PageResponse<T> {
  if (Array.isArray(data)) {
    return {
      content: data as T[],
      page: 0,
      size: (data as T[]).length,
      total: (data as T[]).length,
      totalPages: (data as T[]).length === 0 ? 0 : 1,
    };
  }

  if (data && typeof data === "object" && "content" in data) {
    return data as PageResponse<T>;
  }

  return { content: [], page: 0, size: 0, total: 0, totalPages: 0 };
}
