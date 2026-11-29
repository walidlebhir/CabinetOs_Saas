import { useCallback, useEffect, useRef, useState } from 'react';

import {
  getCabinetSpecialites,
  getCabinetsPage,
  type CabinetSearch,
} from '@/services/cabinet/cabinet.api';
import type { CabinetHome } from '@/types/cabinet';

const PAGE_SIZE = 12;

/**
 * Liste paginée des cabinets publics.
 *
 * Le hook historique `useCabinets` reste inchangé pour les écrans qui attendent
 * la liste complète. Celui-ci est réservé aux écrans qui chargent les cabinets
 * au fil du scroll.
 */
export function usePaginatedCabinets(filters: CabinetSearch = {}) {
  const recherche = filters.recherche?.trim() ?? '';
  const specialite = filters.specialite?.trim() ?? '';
  const ville = filters.ville?.trim() ?? '';

  const [cabinets, setCabinets] = useState<CabinetHome[]>([]);
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef(0);

  const load = useCallback(
    async (refresh = false) => {
      const requestId = ++requestRef.current;
      if (refresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      try {
        const data = await getCabinetsPage(0, PAGE_SIZE, { recherche, specialite, ville });
        if (requestId !== requestRef.current) return;
        setCabinets(data.content);
        setPage(data.page);
        setTotal(data.total);
        setTotalPages(data.totalPages);
      } catch (cause) {
        if (requestId !== requestRef.current) return;
        setError(cause instanceof Error ? cause.message : 'Impossible de charger les cabinets.');
      } finally {
        if (requestId !== requestRef.current) return;
        setLoading(false);
        setRefreshing(false);
      }
    },
    [recherche, specialite, ville]
  );

  useEffect(() => {
    const requestId = ++requestRef.current;
    getCabinetsPage(0, PAGE_SIZE, { recherche, specialite, ville })
      .then((data) => {
        if (requestId !== requestRef.current) return;
        setCabinets(data.content);
        setPage(data.page);
        setTotal(data.total);
        setTotalPages(data.totalPages);
      })
      .catch((cause: unknown) => {
        if (requestId !== requestRef.current) return;
        setError(cause instanceof Error ? cause.message : 'Impossible de charger les cabinets.');
      })
      .finally(() => {
        if (requestId === requestRef.current) setLoading(false);
      });

    return () => {
      requestRef.current += 1;
    };
  }, [recherche, specialite, ville]);

  useEffect(() => {
    let active = true;
    getCabinetSpecialites()
      .then((data) => {
        if (active) setSpecialties(data);
      })
      .catch(() => {
        // Les spécialités déduites de la liste restent disponibles en secours.
      });
    return () => {
      active = false;
    };
  }, []);

  const loadMore = useCallback(async () => {
    if (loadingMore || loading || page + 1 >= totalPages) return;
    const requestId = requestRef.current;
    setLoadingMore(true);
    try {
      const data = await getCabinetsPage(page + 1, PAGE_SIZE, { recherche, specialite, ville });
      if (requestId !== requestRef.current) return;
      setCabinets((current) => [...current, ...data.content]);
      setPage(data.page);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch (cause) {
      if (requestId !== requestRef.current) return;
      setError(cause instanceof Error ? cause.message : 'Impossible de charger plus de cabinets.');
    } finally {
      if (requestId === requestRef.current) setLoadingMore(false);
    }
  }, [loading, loadingMore, page, recherche, specialite, totalPages, ville]);

  return {
    cabinets,
    specialties,
    loading,
    refreshing,
    loadingMore,
    error,
    hasMore: page + 1 < totalPages,
    total,
    reload: load,
    loadMore,
  };
}
