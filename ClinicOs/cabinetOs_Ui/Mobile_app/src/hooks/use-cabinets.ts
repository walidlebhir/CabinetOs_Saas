import { useCallback, useEffect, useState } from 'react';

import { getCabinets } from '@/services/cabinet/cabinet.api';
import type { CabinetHome } from '@/types/cabinet';

export function useCabinets() {
  const [cabinets, setCabinets] = useState<CabinetHome[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const data = await getCabinets();
      setCabinets(data);
    } catch (e) {
      setError((e as Error).message ?? 'Impossible de charger les cabinets.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    getCabinets()
      .then((data) => {
        if (active) setCabinets(data);
      })
      .catch((e: unknown) => {
        if (!active) return;
        setError(e instanceof Error ? e.message : 'Impossible de charger les cabinets.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { cabinets, loading, refreshing, error, reload: load };
}
